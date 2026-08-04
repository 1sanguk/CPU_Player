export const GAME_DURATION_MS = 5 * 60 * 1000;
export const WAITING_JOB_LIMIT = 20;
export const GAME_OVER_JOB_COUNT = WAITING_JOB_LIMIT + 1;
export const WORKER_COUNT = 4;
export const COOLING_DURATION_MS = 5_000;

export const getJobArrivalIntervalMs = (elapsedMs: number): number => {
  if (elapsedMs >= 3 * 60 * 1000) return 1_700;
  if (elapsedMs >= 2 * 60 * 1000) return 2_500;
  if (elapsedMs >= 60 * 1000) return 3_500;
  return 4_500;
};
