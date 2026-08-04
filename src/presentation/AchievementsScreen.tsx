import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Award, LockKeyhole } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import { achievementValue, achievements, type AchievementMetric } from "../domain/achievementCatalog";
import type { Player } from "../domain/types";

type Filter = "all" | AchievementMetric;
type StatusFilter = "all" | "completed" | "incomplete";
const statusFilters: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "전체" },
  { id: "completed", label: "완료된 것" },
  { id: "incomplete", label: "미완료된 것" },
];
const filters: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "전체" }, { id: "games", label: "플레이" }, { id: "wins", label: "생존" }, { id: "totalScore", label: "누적 점수" },
  { id: "coins", label: "코인" }, { id: "jobs", label: "작업" }, { id: "bonusJobs", label: "보너스" }, { id: "highScore", label: "최고 점수" },
  { id: "bestJobs", label: "최다 처리" }, { id: "items", label: "수집" }, { id: "level", label: "레벨" },
];

export function AchievementsScreen({ gateway, player, onPlayerChange, onBack }: { gateway: PlayerGateway; player: Player; onPlayerChange: (player: Player) => void; onBack: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [newAchievementIds] = useState(() => new Set(player.achievementIds.filter((id) => !player.seenAchievementIds.includes(id))));
  const markedSeen = useRef(false);
  useEffect(() => {
    if (newAchievementIds.size === 0 || markedSeen.current) return;
    markedSeen.current = true;
    void gateway.markAchievementsSeen(player).then(onPlayerChange);
  }, [gateway, newAchievementIds, onPlayerChange, player]);
  const completed = achievements.filter((item) => achievementValue(player, item.metric) >= item.target).length;
  const visible = achievements.filter((item) => {
    const categoryMatches = filter === "all" || item.metric === filter;
    const unlocked = achievementValue(player, item.metric) >= item.target;
    const statusMatches = statusFilter === "all" || (statusFilter === "completed" ? unlocked : !unlocked);
    return categoryMatches && statusMatches;
  });
  return <section className="sub-screen achievements-screen">
    <header className="sub-header"><button className="icon-button" onClick={onBack}><ArrowLeft /></button><div><p className="eyebrow">SYSTEM MILESTONES</p><h1>나의 <span>업적</span></h1></div><div className="achievement-total"><Award /> <strong>{completed}</strong><span>/ {achievements.length}</span></div></header>
    <div className="achievement-progress"><i style={{ width: `${completed / achievements.length * 100}%` }} /><span>{Math.round(completed / achievements.length * 100)}% 완료</span></div>
    <div className="achievement-status-tabs" aria-label="업적 달성 상태">{statusFilters.map((item) => <button key={item.id} className={statusFilter === item.id ? "active" : ""} onClick={() => setStatusFilter(item.id)}>{item.label}</button>)}</div>
    <div className="achievement-filters" aria-label="업적 종류">{filters.map((item) => <button key={item.id} className={filter === item.id ? "active" : ""} onClick={() => setFilter(item.id)}>{item.label}</button>)}</div>
    {visible.length === 0 && <div className="achievement-empty panel">조건에 맞는 업적이 없습니다.</div>}
    <div className="achievement-grid">{visible.map((item) => {
      const value = achievementValue(player, item.metric);
      const unlocked = value >= item.target;
      const progress = Math.min(100, value / item.target * 100);
      return <article key={item.id} className={`achievement-card panel ${unlocked ? "unlocked" : "locked"} ${newAchievementIds.has(item.id) ? "new" : ""}`}>
        {newAchievementIds.has(item.id) && <b className="new-badge">NEW</b>}<span className="achievement-symbol">{unlocked ? item.symbol : <LockKeyhole />}</span><div><small>TIER {String(item.tier).padStart(2, "0")}</small><h2>{item.name}</h2><p>{item.description}</p><div className="mini-progress"><i style={{ width: `${progress}%` }} /></div><em>{Math.min(value, item.target).toLocaleString()} / {item.target.toLocaleString()}</em></div>
      </article>;
    })}</div>
  </section>;
}
