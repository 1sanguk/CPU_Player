export type StageEventType = "rush" | "heat" | "coreFailure" | "coolingLock" | "memoryPressure" | "hiddenInfo";

export type StageDesign = {
  band: string;
  title: string;
  events: StageEventType[];
  eventIntervalMs: number;
  specialName: string | null;
  specialArrivalMultiplier: number;
};

export const getStageDesign = (level: number): StageDesign => {
  const specialName = level % 10 === 0 ? "CPU 한계 시험" : level % 5 === 0 ? "집중 처리 시험" : null;
  const specialArrivalMultiplier = specialName ? 0.9 : 1;
  if (level <= 5) return { band: "1–5", title: "기본 처리", events: [], eventIntervalMs: 45_000, specialName, specialArrivalMultiplier };
  if (level <= 10) return { band: "6–10", title: "우선순위 훈련", events: ["rush"], eventIntervalMs: 42_000, specialName, specialArrivalMultiplier };
  if (level <= 20) return { band: "11–20", title: "온도 관리", events: ["rush", "heat"], eventIntervalMs: 38_000, specialName, specialArrivalMultiplier };
  if (level <= 30) return { band: "21–30", title: "장애 대응", events: ["rush", "heat", "coreFailure"], eventIntervalMs: 34_000, specialName, specialArrivalMultiplier };
  if (level <= 40) return { band: "31–40", title: "자원 부족", events: ["coreFailure", "coolingLock", "memoryPressure"], eventIntervalMs: 30_000, specialName, specialArrivalMultiplier };
  return { band: "41–50", title: "최종 스트레스 테스트", events: ["rush", "heat", "coreFailure", "coolingLock", "memoryPressure", "hiddenInfo"], eventIntervalMs: 26_000, specialName, specialArrivalMultiplier };
};

export const eventCopy: Record<StageEventType, string> = {
  rush: "요청 폭주! 작업 도착 속도가 잠시 빨라집니다.",
  heat: "열기 유입! CPU 온도가 빠르게 오릅니다.",
  coreFailure: "처리 칸 장애! 마지막 처리 칸이 잠시 멈춥니다.",
  coolingLock: "냉각 장치 점검! 냉각을 잠시 사용할 수 없습니다.",
  memoryPressure: "메모리 부족! 대기 작업 한도가 잠시 16개로 줄어듭니다.",
  hiddenInfo: "정보 오류! 작업의 상세 정보가 잠시 가려집니다.",
};

export const chooseStageEvent = (design: StageDesign, random: () => number = Math.random) =>
  design.events[Math.floor(random() * design.events.length)] ?? null;
