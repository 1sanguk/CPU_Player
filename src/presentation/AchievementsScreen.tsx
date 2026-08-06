import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Award, LockKeyhole } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import { achievementValue, achievements, type AchievementMetric } from "../domain/achievementCatalog";
import type { Player } from "../domain/types";
import { useLang } from "../i18n/LangContext";

type Filter = "all" | AchievementMetric;
type StatusFilter = "all" | "completed" | "incomplete";

export function AchievementsScreen({ gateway, player, onPlayerChange, onBack }: { gateway: PlayerGateway; player: Player; onPlayerChange: (player: Player) => void; onBack: () => void }) {
  const { t } = useLang();
  const ta = t.achievements;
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

  return (
    <section className="sub-screen achievements-screen">
      <header className="sub-header">
        <button className="icon-button" onClick={onBack}><ArrowLeft /></button>
        <div><p className="eyebrow">SYSTEM MILESTONES</p><h1>나의 <span>{ta.title}</span></h1></div>
        <div className="achievement-total"><Award /> <strong>{completed}</strong><span>/ {achievements.length}</span></div>
      </header>
      <div className="achievement-progress">
        <i style={{ width: `${(completed / achievements.length) * 100}%` }} />
        <span>{ta.progressLabel(Math.round((completed / achievements.length) * 100))}</span>
      </div>
      <div className="achievement-status-tabs" aria-label={ta.statusAria}>
        {ta.statusFilters.map((item) => (
          <button key={item.id} className={statusFilter === item.id ? "active" : ""} onClick={() => setStatusFilter(item.id as StatusFilter)}>
            {item.label}
          </button>
        ))}
      </div>
      <div className="achievement-filters" aria-label={ta.typeAria}>
        {ta.filters.map((item) => (
          <button key={item.id} className={filter === item.id ? "active" : ""} onClick={() => setFilter(item.id as Filter)}>
            {item.label}
          </button>
        ))}
      </div>
      {visible.length === 0 && <div className="achievement-empty panel">{ta.empty}</div>}
      <div className="achievement-grid">
        {visible.map((item) => {
          const value = achievementValue(player, item.metric);
          const unlocked = value >= item.target;
          const progress = Math.min(100, (value / item.target) * 100);
          const series = ta.series[item.metric];
          const displayName = series ? series.title : item.name;
          const displayDesc = series ? series.description(item.target) : item.description;
          return (
            <article key={item.id} className={`achievement-card panel ${unlocked ? "unlocked" : "locked"} ${newAchievementIds.has(item.id) ? "new" : ""}`}>
              {newAchievementIds.has(item.id) && <b className="new-badge">NEW</b>}
              <span className="achievement-symbol">{unlocked ? item.symbol : <LockKeyhole />}</span>
              <div>
                <small>TIER {String(item.tier).padStart(2, "0")}</small>
                <h2>{displayName}</h2>
                <p>{displayDesc}</p>
                <div className="mini-progress"><i style={{ width: `${progress}%` }} /></div>
                <em>{Math.min(value, item.target).toLocaleString()} / {item.target.toLocaleString()}</em>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
