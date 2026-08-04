import type { Importance, Job } from "./types";

type JobTemplate = Omit<Job, "id" | "remainingMs" | "arrivalOrder">;

let nextArrivalOrder = 1;

const templates: JobTemplate[] = [
  { name: "메시지 보내기", icon: "✦", durationMs: 2_500, deadlineMs: 32_000, importance: "low", score: 90 },
  { name: "사진 열기", icon: "▧", durationMs: 3_500, deadlineMs: 36_000, importance: "normal", score: 130 },
  { name: "파일 저장", icon: "◇", durationMs: 4_800, deadlineMs: 42_000, importance: "normal", score: 170 },
  { name: "결제 확인", icon: "★", durationMs: 6_500, deadlineMs: 38_000, importance: "high", score: 280 },
  { name: "사진 정리", icon: "◫", durationMs: 7_500, deadlineMs: 48_000, importance: "normal", score: 220 },
  { name: "긴급 요청", icon: "!", durationMs: 4_200, deadlineMs: 28_000, importance: "high", score: 320 },
  { name: "큰 파일 계산", icon: "⬡", durationMs: 9_000, deadlineMs: 52_000, importance: "high", score: 360 },
  { name: "백그라운드 백업", icon: "◌", durationMs: 12_000, deadlineMs: 58_000, importance: "normal", score: 420 },
  { name: "잠금 보안 검사", icon: "▣", durationMs: 8_500, deadlineMs: 34_000, importance: "high", score: 460, requiredWorkerId: 0 },
  { name: "묶음 데이터 정리", icon: "⧉", durationMs: 10_500, deadlineMs: 45_000, importance: "normal", score: 500, completionUnits: 2 },
  { name: "분할 압축", icon: "⑂", durationMs: 8_000, deadlineMs: 30_000, importance: "normal", score: 480, spawnCount: 2 },
  { name: "오류 복구", icon: "⚠", durationMs: 7_000, deadlineMs: 26_000, importance: "high", score: 540, heatOnAssign: 8 },
];

const allowedTemplates = (elapsedMs: number, level: number): JobTemplate[] => {
  const levelLimit = level >= 41 ? 12 : level >= 31 ? 11 : level >= 21 ? 9 : level >= 11 ? 8 : 7;
  if (elapsedMs < 60_000) return templates.slice(0, Math.min(3, levelLimit));
  if (elapsedMs < 120_000) return templates.slice(0, Math.min(5, levelLimit));
  return templates.slice(0, levelLimit);
};

export const createJob = (elapsedMs: number, random: () => number = Math.random, durationMultiplier = 1, bonusTimeMultiplier = 1, level = 1): Job => {
  const pool = allowedTemplates(elapsedMs, level);
  const template = pool[Math.floor(random() * pool.length)] ?? pool[0];
  return {
    ...template,
    id: crypto.randomUUID(),
    arrivalOrder: nextArrivalOrder++,
    durationMs: template.durationMs * durationMultiplier,
    remainingMs: template.durationMs * durationMultiplier,
    deadlineMs: template.deadlineMs * bonusTimeMultiplier,
  };
};

export const importanceLabel: Record<Importance, string> = {
  low: "가벼움",
  normal: "보통",
  high: "중요",
};
