import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Music, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import { GAME_DURATION_MS, WAITING_JOB_LIMIT } from "../domain/config";
import { activateCooling, activateSkill, assignJob, createInitialGameState, tickGame, togglePause, waitingStatus } from "../domain/gameRules";
import { displayKey, findAction, jobActions, workerActions } from "../domain/keyBindings";
import type { GameState, Player } from "../domain/types";
import { GameDock } from "./GameDock";
import { calculateEarnedCoins, createGameModifiers } from "../domain/progression";
import { type StageEventType, eventCopy, getStageDesign } from "../domain/stageDesign";
import { playSfx, setAudioScene, setGameAudioIntensity } from "../infrastructure/audioEngine";
import { useLang } from "../i18n/LangContext";

type Props = {
  gateway: PlayerGateway;
  player: Player;
  onPlayerChange: (player: Player) => void;
  onExit: () => void;
  demoMode?: boolean;
  persistResults?: boolean;
};

const formatTime = (milliseconds: number) => {
  const seconds = Math.ceil(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
};

export function GameScreen({ gateway, player, onPlayerChange, onExit, demoMode = false, persistResults = true }: Props) {
  const { t } = useLang();
  const tg = t.game;
  const gameDurationMs = demoMode ? 120_000 : GAME_DURATION_MS;
  const [game, setGame] = useState<GameState>(() => createInitialGameState(createGameModifiers(player), gameDurationMs));
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [skillEffect, setSkillEffect] = useState<{ id: string; label: string; key: number } | null>(null);
  const lastTick = useRef(performance.now());
  const previousCompletedJobs = useRef(game.completedJobs);
  const previousStatus = useRef(game.status);
  const previousEvent = useRef(game.activeEvent);
  const stage = getStageDesign(game.modifiers.level);
  const demoSkillIds = ["skill-overclock", "skill-cleanup", "skill-shield", "skill-purge", "skill-freeze", "skill-repair"];
  const dockPlayer = demoMode ? { ...player, purchasedItems: [...new Set([...player.purchasedItems, ...demoSkillIds])] } : player;

  const displayStageTitle = tg.stageTitles[stage.title] ?? stage.title;
  const displaySpecialName = stage.specialName ? (tg.stageSpecialNames[stage.specialName] ?? stage.specialName) : null;
  const displayEventCopy = (key: StageEventType) => tg.eventCopy[key] ?? eventCopy[key];

  useEffect(() => {
    const waitingCount = game.waitingJobs.length;
    const queueIntensity = waitingCount >= 15 ? .9 : waitingCount >= 10 ? .6 : waitingCount >= 5 ? .3 : 0;
    setGameAudioIntensity(queueIntensity);
  }, [game.waitingJobs.length]);

  useEffect(() => {
    setAudioScene(game.status === "won" || game.status === "lost" ? "silent" : "game", player.settings);
  }, [game.status, player.settings]);

  useEffect(() => {
    if (!skillEffect) return;
    const timeout = window.setTimeout(() => setSkillEffect(null), 1_050);
    return () => window.clearTimeout(timeout);
  }, [skillEffect]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const now = performance.now();
      const elapsed = Math.min(250, now - lastTick.current);
      lastTick.current = now;
      setGame((current) => tickGame(current, elapsed));
    }, 100);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if ((game.status !== "won" && game.status !== "lost") || saved) return;
    setSaved(true);
    if (!persistResults) return;
    const earnedCoins = calculateEarnedCoins(game.score, game.status === "won");
    void gateway.saveGameResult(player, { score: game.score, earnedCoins, completedJobs: game.completedJobs, bonusJobs: game.bonusJobs, won: game.status === "won" }).then(onPlayerChange);
  }, [game.status, game.score, game.completedJobs, game.bonusJobs, gateway, onPlayerChange, persistResults, player, saved]);

  useEffect(() => {
    if (game.completedJobs > previousCompletedJobs.current) playSfx("complete");
    previousCompletedJobs.current = game.completedJobs;
    if (previousStatus.current !== game.status && (game.status === "won" || game.status === "lost")) playSfx(game.status === "won" ? "win" : "lose");
    previousStatus.current = game.status;
    if (game.activeEvent && previousEvent.current !== game.activeEvent) playSfx("warning");
    previousEvent.current = game.activeEvent;
  }, [game.activeEvent, game.completedJobs, game.status]);

  const updateAudioSettings = useCallback((patch: Partial<Player["settings"]>) => {
    const nextSettings = { ...player.settings, ...patch };
    onPlayerChange({ ...player, settings: nextSettings });
    void gateway.updateSettings(player.id, nextSettings);
  }, [gateway, onPlayerChange, player]);

  const restart = () => {
    setGame(createInitialGameState(createGameModifiers(player), gameDurationMs));
    setSelectedJobId(null);
    setSaved(false);
    lastTick.current = performance.now();
  };

  const placeJob = useCallback((workerId: number) => {
    if (!selectedJobId) return;
    const selectedJob = game.waitingJobs.find((job) => job.id === selectedJobId);
    if (!selectedJob || (selectedJob.requiredWorkerId !== undefined && selectedJob.requiredWorkerId !== workerId)) return;
    setGame((current) => assignJob(current, selectedJobId, workerId));
    playSfx("assign");
    setSelectedJobId(null);
  }, [game.waitingJobs, selectedJobId]);

  const showSkillEffect = (id: string) => setSkillEffect({ id, label: tg.skillLabels[id] ?? id, key: Date.now() });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.matches("input, textarea, select") || event.repeat) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (showExitConfirm) {
          setShowExitConfirm(false);
        } else if (game.status === "playing" || game.status === "paused") {
          lastTick.current = performance.now();
          setGame(togglePause);
        }
        return;
      }
      if (showExitConfirm) return;
      const action = findAction(player.settings.keyBindings, event);
      if (!action) return;
      event.preventDefault();
      const jobIndex = jobActions.indexOf(action);
      if (jobIndex >= 0) { const job = game.waitingJobs[jobIndex]; if (job) setSelectedJobId(job.id); return; }
      const workerIndex = workerActions.indexOf(action);
      if (workerIndex >= 0) { placeJob(workerIndex); return; }
      if (action === "cooling") { setGame(activateCooling); showSkillEffect("cooling"); playSfx("skill"); }
      if (action === "pause") { lastTick.current = performance.now(); setGame(togglePause); }
      if (action === "help") setShowHelp((current) => !current);
      if (action === "dock") setDockCollapsed((current) => !current);
      if (action === "mute") updateAudioSettings({ soundEnabled: !player.settings.soundEnabled });
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [game.status, game.waitingJobs, placeJob, player, showExitConfirm, updateAudioSettings]);

  const elapsedMs = game.gameDurationMs - game.remainingGameMs;
  const isRush = elapsedMs >= game.gameDurationMs * .6;
  const queueTone = waitingStatus(game.waitingJobs.length);
  const queueLimit = game.activeEvent === "memoryPressure" ? 16 : WAITING_JOB_LIMIT;
  const requestExit = () => { if (game.status === "playing") setGame(togglePause); };
  const useCooling = () => { setGame(activateCooling); showSkillEffect("cooling"); playSfx("skill"); };
  const useSkill = (skillId: string) => { setGame((current) => activateSkill(current, skillId)); showSkillEffect(skillId); playSfx("skill"); };

  return (
    <section className={`game-screen ${queueTone} ${game.temperature >= 85 ? "overheated" : ""}`}>
      <header className="game-topbar">
        <button className="icon-button" onClick={requestExit} aria-label={tg.backToMenuAria}><ArrowLeft /></button>
        <div className="game-brand">CPU <span>PLAYER</span><small>{demoMode ? "2 MIN DEMO · NO RECORD" : `LEVEL ${game.modifiers.level} · LIVE CONTROL`}</small></div>
        <div className="hud-row">
          <Hud label={tg.hudTime} value={formatTime(game.remainingGameMs)} accent />
          <Hud label={tg.hudWaiting} value={`${game.waitingJobs.length} / ${queueLimit}`} tone={queueTone} />
          <Hud label={tg.hudNext} value={tg.nextSec((game.nextJobInMs / 1000).toFixed(1))} pulse={game.nextJobInMs <= 1_000} />
          <Hud label={tg.hudTemp} value={`${Math.round(game.temperature)}°C`} tone={game.temperature >= 85 ? "danger" : "stable"} />
          <Hud label={tg.hudScore} value={game.score.toLocaleString()} />
        </div>
        <button className="icon-button" onClick={() => setGame(togglePause)} aria-label={game.status === "paused" ? tg.resumeAria : tg.pauseAria}>
          {game.status === "paused" ? <Play /> : <Pause />}
        </button>
      </header>

      <div className={`stage-strip ${game.activeEvent ? "event" : ""}`}>
        <span><small>PLAYER LEVEL</small><strong>Lv.{game.modifiers.level}</strong></span>
        <span><small>STAGE {stage.band}</small><strong>{displaySpecialName ?? displayStageTitle}</strong></span>
        <span>
          <small>{tg.statusLabel}</small>
          <strong>{game.activeEvent ? `${displayEventCopy(game.activeEvent)} ${Math.ceil(game.eventRemainingMs / 1000)}s` : tg.statusNormal}</strong>
        </span>
      </div>

      <div className="game-alert">
        <span className="status-dot" /> {game.activeEvent ? displayEventCopy(game.activeEvent) : isRush ? tg.statusRush : game.message}
      </div>

      <div className="game-board">
        <section className="workers-panel">
          <div className="section-heading">
            <div><p className="panel-code">PROCESSING CORES</p><h2>{tg.slotsHeading}</h2></div>
            <span>{tg.slotsCount(game.workers.filter((worker) => worker.job).length, game.workers.length)}</span>
          </div>
          <div className="worker-grid">
            {game.workers.map((worker) => {
              const progress = worker.job ? 100 - (worker.job.remainingMs / worker.job.durationMs) * 100 : 0;
              const disabledByEvent = game.activeEvent === "coreFailure" && worker.id === game.workers.length - 1;
              return (
                <button key={worker.id} className={`worker-slot ${worker.job ? "active" : "empty"} ${selectedJobId && !worker.job && !disabledByEvent ? "ready" : ""} ${disabledByEvent ? "disabled-core" : ""}`} onClick={() => placeJob(worker.id)} disabled={Boolean(worker.job) || disabledByEvent}>
                  <span className="worker-index">CORE {String(worker.id + 1).padStart(2, "0")} <kbd>{displayKey(player.settings.keyBindings[workerActions[worker.id]])}</kbd></span>
                  {disabledByEvent ? (
                    <><span className="empty-core">×</span><strong>{tg.slotFailure}</strong><small>{tg.slotRecover(Math.ceil(game.eventRemainingMs / 1000))}</small></>
                  ) : worker.job ? (
                    <><span className="processing-ring" style={{ "--progress": `${progress * 3.6}deg` } as React.CSSProperties}><span>{Math.round(progress)}%</span></span><strong>{worker.job.name}</strong><small>{tg.slotTimeLeft((worker.job.remainingMs / 1000).toFixed(1))}</small><div className="progress-track"><i style={{ width: `${progress}%` }} /></div></>
                  ) : (
                    <><span className="empty-core">+</span><strong>{selectedJobId ? tg.slotAssignHere : tg.slotEmpty}</strong><small>{selectedJobId ? tg.slotClickHint : tg.slotSelectFirst}</small></>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <GameDock game={game} player={dockPlayer} selectedJobId={selectedJobId} collapsed={dockCollapsed} onSelectJob={setSelectedJobId} onToggle={() => setDockCollapsed((current) => !current)} onCooling={useCooling} onSkill={useSkill} />

      {skillEffect && (
        <div key={skillEffect.key} className={`skill-effect skill-effect-${skillEffect.id}`} aria-live="polite">
          <div className="skill-effect-ring" /><div className="skill-effect-scan" />
          <strong>{skillEffect.label}</strong><small>{tg.skillActivated}</small>
        </div>
      )}

      {game.status === "paused" && !showExitConfirm && (
        <div className="game-overlay">
          <div className="result-card panel pause-card">
            <p className="eyebrow">SYSTEM PAUSED</p>
            <h2>{tg.pauseTitle}</h2>
            <p>{tg.pauseBody}</p>
            <div className="pause-audio">
              <AudioControl icon={<Music />} label={tg.bgm} enabled={player.settings.bgmEnabled} volume={player.settings.bgmVolume} onLabel={tg.on} offLabel={tg.off} onToggle={() => updateAudioSettings({ bgmEnabled: !player.settings.bgmEnabled })} onVolume={(bgmVolume) => updateAudioSettings({ bgmVolume })} />
              <AudioControl icon={player.settings.soundEnabled ? <Volume2 /> : <VolumeX />} label={tg.sfx} enabled={player.settings.soundEnabled} volume={player.settings.soundVolume} onLabel={tg.on} offLabel={tg.off} onToggle={() => updateAudioSettings({ soundEnabled: !player.settings.soundEnabled })} onVolume={(soundVolume) => updateAudioSettings({ soundVolume })} />
            </div>
            <div className="pause-actions">
              <button className="primary-button" onClick={() => { lastTick.current = performance.now(); setGame(togglePause); }}><Play size={18} /> {tg.resume}</button>
              <button className="danger-button" onClick={() => setShowExitConfirm(true)}>{tg.endGame}</button>
            </div>
          </div>
        </div>
      )}

      {showHelp && (
        <div className="game-overlay">
          <div className="result-card panel key-help">
            <p className="eyebrow">KEYBOARD CONTROL</p>
            <h2>{tg.helpTitle}</h2>
            <div className="help-grid">
              <span>{tg.helpSelectTask}</span><strong>{jobActions.slice(0, 9).map((action) => displayKey(player.settings.keyBindings[action])).join(" · ")}</strong>
              <span>{tg.helpSlot}</span><strong>{workerActions.map((action) => displayKey(player.settings.keyBindings[action])).join(" · ")}</strong>
              <span>{tg.helpCooling}</span><strong>{displayKey(player.settings.keyBindings.cooling)}</strong>
              <span>{tg.helpTaskBar}</span><strong>{displayKey(player.settings.keyBindings.dock)}</strong>
              <span>{tg.helpPause}</span><strong>{displayKey(player.settings.keyBindings.pause)}</strong>
              <span>{tg.helpSound}</span><strong>{displayKey(player.settings.keyBindings.mute)}</strong>
            </div>
            <button className="primary-button" onClick={() => setShowHelp(false)}>{tg.helpOk}</button>
          </div>
        </div>
      )}

      {showExitConfirm && (
        <div className="game-overlay">
          <div className="result-card panel exit-confirm">
            <p className="eyebrow">LEAVE GAME?</p>
            <h2>{tg.confirmTitle}</h2>
            <p>{tg.confirmBody}</p>
            <div className="result-actions">
              <button className="secondary-button" onClick={() => setShowExitConfirm(false)}>{tg.backToPause}</button>
              <button className="danger-button" onClick={onExit}>{tg.leaveGame}</button>
            </div>
          </div>
        </div>
      )}

      {(game.status === "won" || game.status === "lost") && (
        <div className="game-overlay">
          <div className={`result-card panel ${game.status}`}>
            <p className="eyebrow">{game.status === "won" ? "SYSTEM SURVIVED" : "CPU OVERLOAD"}</p>
            <h2>{game.status === "won" ? (demoMode ? tg.wonTitleDemo : tg.wonTitle) : tg.lostTitle}</h2>
            <div className="result-score"><small>{tg.thisScore}</small><strong>{game.score.toLocaleString()}</strong></div>
            <p>
              {tg.completedJobs(game.completedJobs)} · {persistResults ? tg.earnedCoins(calculateEarnedCoins(game.score, game.status === "won")) : tg.demoNoSave}
            </p>
            <ResultFeedback game={game} />
            <div className="result-actions">
              <button className="secondary-button" onClick={onExit}>{tg.mainMenu}</button>
              <button className="primary-button" onClick={restart}><RotateCcw size={18} /> {tg.playAgain}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Hud({ label, value, accent, tone, pulse }: { label: string; value: string; accent?: boolean; tone?: string; pulse?: boolean }) {
  return <div className={`hud ${accent ? "accent" : ""} ${tone ?? ""} ${pulse ? "pulse" : ""}`}><small>{label}</small><strong>{value}</strong></div>;
}

function AudioControl({ icon, label, enabled, volume, onLabel, offLabel, onToggle, onVolume }: { icon: React.ReactNode; label: string; enabled: boolean; volume: number; onLabel: string; offLabel: string; onToggle: () => void; onVolume: (volume: number) => void }) {
  return (
    <div className="pause-audio-row">
      <button className={`audio-toggle ${enabled ? "on" : ""}`} onClick={onToggle}>{icon}<span>{label}</span><strong>{enabled ? onLabel : offLabel}</strong></button>
      <input aria-label={`${label} 음량`} type="range" min="0" max="100" value={volume} disabled={!enabled} onChange={(event) => onVolume(Number(event.target.value))} />
      <em>{volume}%</em>
    </div>
  );
}

function ResultFeedback({ game }: { game: GameState }) {
  const { t } = useLang();
  const tg = t.game;
  const queueFailure = game.status === "lost";
  const heatWasHigh = game.maxTemperature >= 90;
  const bonusRate = game.completedJobs > 0 ? game.bonusJobs / game.completedJobs : 0;
  const title = queueFailure ? tg.feedbackQueue : heatWasHigh ? tg.feedbackCloseCall : tg.feedbackStable;
  const tips = [
    queueFailure ? tg.feedbackQueueTip : tg.feedbackQueueOk,
    heatWasHigh ? tg.feedbackHeatTip : tg.feedbackHeatOk,
    bonusRate < .35 ? tg.feedbackBonusTip : tg.feedbackBonusOk,
  ];
  return <div className="result-feedback"><strong>{title}</strong>{tips.map((tip) => <p key={tip}>• {tip}</p>)}</div>;
}
