import { ChevronDown, ChevronUp, Fan, Gauge, ListX, Shield, Snowflake, Trash2, Wrench } from "lucide-react";
import { displayKey, jobActions } from "../domain/keyBindings";
import { importanceLabel } from "../domain/jobFactory";
import type { GameState, Player } from "../domain/types";
import { useLang } from "../i18n/LangContext";

type Props = {
  game: GameState;
  player: Player;
  selectedJobId: string | null;
  collapsed: boolean;
  onSelectJob: (jobId: string) => void;
  onToggle: () => void;
  onCooling: () => void;
  onSkill: (skillId: string) => void;
};

const skillIcons = [Fan, Gauge, Trash2, Shield, ListX, Snowflake, Wrench];
const skillIds = ["cooling", "skill-overclock", "skill-cleanup", "skill-shield", "skill-purge", "skill-freeze", "skill-repair"];
const skillItemIds = [null, "skill-overclock", "skill-cleanup", "skill-shield", "skill-purge", "skill-freeze", "skill-repair"];

export function GameDock({ game, player, selectedJobId, collapsed, onSelectJob, onToggle, onCooling, onSkill }: Props) {
  const { t } = useLang();
  const td = t.dock;
  const orderedJobs = [...game.waitingJobs].sort((a, b) => a.arrivalOrder - b.arrivalOrder);

  return (
    <aside className={`game-dock ${collapsed ? "collapsed" : ""}`}>
      <button className="dock-toggle" onClick={onToggle}>
        {collapsed ? <ChevronUp /> : <ChevronDown />}
        <span>{collapsed ? td.openBar : td.collapseBar}</span>
        <kbd>{displayKey(player.settings.keyBindings.dock)}</kbd>
      </button>
      <div className="skill-dock">
        <div className="dock-label"><small>ACTIVE SKILLS</small><strong>{td.skillsLabel}</strong></div>
        <div className="skill-list">
          {skillIds.map((skillId, i) => {
            const itemId = skillItemIds[i];
            const def = td.skillDefs[i];
            const unlocked = !itemId || player.purchasedItems.includes(itemId);
            const cooldown = skillId === "cooling" ? game.coolingRemainingMs : game.skillCooldowns[skillId] ?? 0;
            const Icon = skillIcons[i];
            return (
              <button
                key={skillId}
                className={!unlocked ? "locked" : ""}
                disabled={!unlocked || cooldown > 0}
                onClick={() => skillId === "cooling" ? onCooling() : onSkill(skillId)}
              >
                <Icon className={skillId === "cooling" && cooldown > 0 ? "spinning" : ""} />
                <span>
                  <strong>{def.name}</strong>
                  <small>{!unlocked ? td.buyInShop : cooldown > 0 ? td.cooldownSec(Math.ceil(cooldown / 1000)) : def.description}</small>
                </span>
                {skillId === "cooling" && <kbd>{displayKey(player.settings.keyBindings.cooling)}</kbd>}
              </button>
            );
          })}
        </div>
      </div>
      <div className="horizontal-queue">
        <div className="dock-label">
          <small>WAITING QUEUE</small>
          <strong>{td.waitingLabel(game.waitingJobs.length)}</strong>
        </div>
        <div className="horizontal-job-list">
          {orderedJobs.map((job, index) => {
            const hidden = game.activeEvent === "hiddenInfo";
            const importanceLabelText = td.importanceLabel[job.importance] ?? importanceLabel[job.importance];
            return (
              <button
                key={job.id}
                className={`horizontal-job importance-${job.importance} ${job.deadlineMs <= 0 ? "no-bonus" : ""} ${selectedJobId === job.id ? "selected" : ""}`}
                onClick={() => onSelectJob(job.id)}
              >
                {index < 9 && <kbd>{displayKey(player.settings.keyBindings[jobActions[index]])}</kbd>}
                <span className="job-symbol">{hidden ? "?" : job.icon}</span>
                <span className="job-info">
                  <strong>{hidden ? td.hiddenName : job.name}</strong>
                  <small>
                    {hidden
                      ? td.hiddenDesc
                      : `${job.requiredWorkerId !== undefined ? td.coreOnly(job.requiredWorkerId + 1) : ""}${importanceLabelText} · ${td.processingTime((job.durationMs / 1000).toFixed(1))}`}
                  </small>
                </span>
                {job.deadlineMs > 0 && !hidden && (
                  <span className={`deadline ${job.deadlineMs <= 5_000 ? "urgent" : ""}`}>
                    <small>{td.bonusTime}</small>
                    {Math.ceil(job.deadlineMs / 1000)}s
                  </span>
                )}
              </button>
            );
          })}
          {orderedJobs.length === 0 && <div className="dock-empty">{td.emptyQueue}</div>}
        </div>
      </div>
    </aside>
  );
}
