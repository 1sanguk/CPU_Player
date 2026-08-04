import { getPlayerLevel } from "./progression";
import type { Player } from "./types";

export type AchievementMetric = "games" | "wins" | "totalScore" | "coins" | "jobs" | "bonusJobs" | "highScore" | "bestJobs" | "items" | "level";
export type Achievement = { id: string; metric: AchievementMetric; tier: number; name: string; description: string; target: number; symbol: string };

const series: Array<{ metric: AchievementMetric; title: string; description: (target: number) => string; symbol: string; targets: number[] }> = [
  { metric: "games", title: "시스템 가동", description: (n) => `게임 ${n.toLocaleString()}회 플레이`, symbol: "▶", targets: [1,2,3,5,10,15,20,30,40,50,75,100,150,200,300] },
  { metric: "wins", title: "생존 전문가", description: (n) => `5분 생존 ${n.toLocaleString()}회 성공`, symbol: "◆", targets: [1,2,3,5,8,12,20,30,45,60,80,100,150,200,300] },
  { metric: "totalScore", title: "점수 수집가", description: (n) => `누적 점수 ${n.toLocaleString()} 달성`, symbol: "★", targets: [1000,3000,5000,10000,20000,35000,50000,75000,100000,150000,250000,400000,600000,800000,1000000] },
  { metric: "coins", title: "코인 채굴자", description: (n) => `누적 코인 ${n.toLocaleString()} 획득`, symbol: "●", targets: [500,1000,2000,3000,5000,8000,12000,18000,25000,35000,50000,75000,100000,150000,250000] },
  { metric: "jobs", title: "작업 처리왕", description: (n) => `작업 ${n.toLocaleString()}개 완료`, symbol: "▣", targets: [10,25,50,100,200,350,500,750,1000,1500,2500,4000,6000,8000,10000] },
  { metric: "bonusJobs", title: "보너스 사냥꾼", description: (n) => `보너스 작업 ${n.toLocaleString()}개 완료`, symbol: "+", targets: [5,10,20,40,75,120,200,300,450,650,900,1200,1600,2200,3000] },
  { metric: "highScore", title: "최고 기록", description: (n) => `한 게임 점수 ${n.toLocaleString()} 달성`, symbol: "▲", targets: [500,1000,2000,3000,5000,7500,10000,15000,20000,30000,40000,50000,65000,80000,100000] },
  { metric: "bestJobs", title: "한계 처리", description: (n) => `한 게임에서 작업 ${n}개 완료`, symbol: "⚙", targets: [5,10,15,20,25,30,35,40,45,50,60,70,80,90,100] },
  { metric: "items", title: "시스템 수집가", description: (n) => `상점 아이템 ${n}개 보유`, symbol: "◇", targets: [2,3,5,8,12,16,20,25,30,40,50,65,85,110,140] },
  { metric: "level", title: "CPU 성장", description: (n) => `유저 레벨 ${n} 달성`, symbol: "LV", targets: [2,3,5,7,10,13,16,20,24,28,32,36,40,45,50] },
];

export const achievements: Achievement[] = series.flatMap((group) => group.targets.map((target, index) => ({
  id: `achievement-${group.metric}-${String(index + 1).padStart(2, "0")}`,
  metric: group.metric,
  tier: index + 1,
  name: `${group.title} ${index + 1}`,
  description: group.description(target),
  target,
  symbol: group.symbol,
})));

export const achievementValue = (player: Player, metric: AchievementMetric): number => ({
  games: player.stats.gamesPlayed,
  wins: player.stats.wins,
  totalScore: player.stats.totalScore,
  coins: player.stats.totalCoinsEarned,
  jobs: player.stats.totalJobsCompleted,
  bonusJobs: player.stats.totalBonusJobs,
  highScore: player.highScore,
  bestJobs: player.stats.bestJobsCompleted,
  items: player.purchasedItems.length,
  level: getPlayerLevel(player.lifetimeCoins),
})[metric];

export const unlockAchievements = (player: Player): Player => {
  const unlocked = new Set(player.achievementIds);
  achievements.forEach((achievement) => { if (achievementValue(player, achievement.metric) >= achievement.target) unlocked.add(achievement.id); });
  return { ...player, achievementIds: [...unlocked] };
};
