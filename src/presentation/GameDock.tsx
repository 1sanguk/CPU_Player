import { ChevronDown, ChevronUp, Fan, Gauge, ListX, Shield, Snowflake, Trash2, Wrench } from "lucide-react";
import { displayKey, jobActions } from "../domain/keyBindings";
import { importanceLabel } from "../domain/jobFactory";
import type { GameState, Player } from "../domain/types";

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

const skillDefinitions = [
  { id: "cooling", itemId: null, name: "냉각", description: "온도를 빠르게 낮춤", icon: Fan },
  { id: "skill-overclock", itemId: "skill-overclock", name: "순간 가속", description: "처리 작업 1.8초 진행", icon: Gauge },
  { id: "skill-cleanup", itemId: "skill-cleanup", name: "긴급 정리", description: "오래된 작업 하나 제거", icon: Trash2 },
  { id: "skill-shield", itemId: "skill-shield", name: "입력 보호막", description: "다음 작업 5초 지연", icon: Shield },
  { id: "skill-purge", itemId: "skill-purge", name: "대기열 정화", description: "오래된 작업 3개 제거", icon: ListX },
  { id: "skill-freeze", itemId: "skill-freeze", name: "입력 동결", description: "다음 작업 10초 지연", icon: Snowflake },
  { id: "skill-repair", itemId: "skill-repair", name: "긴급 복구", description: "현재 장애 즉시 해제", icon: Wrench },
];

export function GameDock({ game, player, selectedJobId, collapsed, onSelectJob, onToggle, onCooling, onSkill }: Props) {
  const orderedJobs = [...game.waitingJobs].sort((a, b) => a.arrivalOrder - b.arrivalOrder);
  return <aside className={`game-dock ${collapsed ? "collapsed" : ""}`}>
    <button className="dock-toggle" onClick={onToggle}>{collapsed ? <ChevronUp /> : <ChevronDown />}<span>{collapsed ? "작업 바 열기" : "작업 바 접기"}</span><kbd>{displayKey(player.settings.keyBindings.dock)}</kbd></button>
    <div className="skill-dock">
      <div className="dock-label"><small>ACTIVE SKILLS</small><strong>스킬</strong></div>
      <div className="skill-list">{skillDefinitions.map((skill) => {
        const unlocked = !skill.itemId || player.purchasedItems.includes(skill.itemId);
        const cooldown = skill.id === "cooling" ? game.coolingRemainingMs : game.skillCooldowns[skill.id] ?? 0;
        const Icon = skill.icon;
        return <button key={skill.id} className={!unlocked ? "locked" : ""} disabled={!unlocked || cooldown > 0} onClick={() => skill.id === "cooling" ? onCooling() : onSkill(skill.id)}><Icon className={skill.id === "cooling" && cooldown > 0 ? "spinning" : ""} /><span><strong>{skill.name}</strong><small>{!unlocked ? "상점에서 구매" : cooldown > 0 ? `${Math.ceil(cooldown / 1000)}초 후 사용` : skill.description}</small></span>{skill.id === "cooling" && <kbd>{displayKey(player.settings.keyBindings.cooling)}</kbd>}</button>;
      })}</div>
    </div>
    <div className="horizontal-queue">
      <div className="dock-label"><small>WAITING QUEUE</small><strong>대기 작업 <em>{game.waitingJobs.length}</em></strong></div>
      <div className="horizontal-job-list">{orderedJobs.map((job, index) => <button key={job.id} className={`horizontal-job importance-${job.importance} ${job.deadlineMs <= 0 ? "no-bonus" : ""} ${selectedJobId === job.id ? "selected" : ""}`} onClick={() => onSelectJob(job.id)}>{index < 9 && <kbd>{displayKey(player.settings.keyBindings[jobActions[index]])}</kbd>}<span className="job-symbol">{game.activeEvent === "hiddenInfo" ? "?" : job.icon}</span><span className="job-info"><strong>{game.activeEvent === "hiddenInfo" ? "정보 확인 중" : job.name}</strong><small>{game.activeEvent === "hiddenInfo" ? "잠시 후 복구됩니다" : `${job.requiredWorkerId !== undefined ? `CORE ${job.requiredWorkerId + 1} 전용 · ` : ""}${importanceLabel[job.importance]} · 처리 ${(job.durationMs / 1000).toFixed(1)}초`}</small></span>{job.deadlineMs > 0 && game.activeEvent !== "hiddenInfo" && <span className={`deadline ${job.deadlineMs <= 5_000 ? "urgent" : ""}`}><small>보너스 시간</small>{Math.ceil(job.deadlineMs / 1000)}초</span>}</button>)}{orderedJobs.length === 0 && <div className="dock-empty">새 작업을 기다리는 중입니다.</div>}</div>
    </div>
  </aside>;
}
