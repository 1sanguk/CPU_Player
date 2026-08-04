import {
  COOLING_DURATION_MS,
  GAME_DURATION_MS,
  GAME_OVER_JOB_COUNT,
  WAITING_JOB_LIMIT,
  WORKER_COUNT,
  getDemoJobArrivalIntervalMs,
  getJobArrivalIntervalMs,
} from "./config";
import { createJob } from "./jobFactory";
import type { GameState, Job } from "./types";
import type { GameModifiers } from "./types";
import { defaultGameModifiers } from "./progression";
import { chooseStageEvent, eventCopy, getStageDesign } from "./stageDesign";

export const createInitialGameState = (modifiers: GameModifiers = defaultGameModifiers, gameDurationMs = GAME_DURATION_MS): GameState => {
  const stage = getStageDesign(modifiers.level);
  return ({
  status: "playing",
  gameDurationMs,
  remainingGameMs: gameDurationMs,
  nextJobInMs: gameDurationMs < GAME_DURATION_MS ? getDemoJobArrivalIntervalMs(0) : 2_500 * modifiers.arrivalIntervalMultiplier,
  waitingJobs: [createJob(0, Math.random, modifiers.jobDurationMultiplier, modifiers.bonusTimeMultiplier, modifiers.level), createJob(0, Math.random, modifiers.jobDurationMultiplier, modifiers.bonusTimeMultiplier, modifiers.level), createJob(0, Math.random, modifiers.jobDurationMultiplier, modifiers.bonusTimeMultiplier, modifiers.level)],
  workers: Array.from({ length: WORKER_COUNT }, (_, id) => ({ id, job: null })),
  score: 0,
  completedJobs: 0,
  temperature: 42,
  coolingRemainingMs: 0,
  expiredJobs: 0,
  bonusJobs: 0,
  maxTemperature: 42,
  activeEvent: null,
  eventRemainingMs: 0,
  nextEventInMs: gameDurationMs < GAME_DURATION_MS ? 42_000 : stage.eventIntervalMs,
  skillCooldowns: {},
  message: "작업을 선택한 뒤 빈 처리 칸을 누르세요.",
  modifiers,
  });
};

const progressWorkers = (state: GameState, elapsedMs: number) => {
  let gainedScore = 0;
  let completedJobs = 0;
  let bonusJobs = 0;
  let spawnedJobs = 0;
  const speed = (state.temperature >= 85 ? 0.7 : 1) * state.modifiers.processingSpeedMultiplier;
  const workers = state.workers.map((worker) => {
    if (!worker.job) return worker;
    if (state.activeEvent === "coreFailure" && worker.id === state.workers.length - 1) return worker;
    const remainingMs = worker.job.remainingMs - elapsedMs * speed;
    if (remainingMs > 0) return { ...worker, job: { ...worker.job, remainingMs } };
    const bonusMultiplier = worker.job.bonusEligible ? 1.5 : 1;
    gainedScore += Math.round(worker.job.score * bonusMultiplier * state.modifiers.scoreMultiplier);
    if (worker.job.bonusEligible) bonusJobs += 1;
    completedJobs += worker.job.completionUnits ?? 1;
    spawnedJobs += worker.job.spawnCount ?? 0;
    return { ...worker, job: null };
  });
  return { workers, gainedScore, completedJobs, bonusJobs, spawnedJobs };
};

const ageWaitingJobs = (jobs: Job[], elapsedMs: number) =>
  jobs.map((job) => ({ ...job, deadlineMs: Math.max(0, job.deadlineMs - elapsedMs) }));

const progressCooldowns = (cooldowns: Record<string, number>, elapsedMs: number) =>
  Object.fromEntries(Object.entries(cooldowns).map(([id, remaining]) => [id, Math.max(0, remaining - elapsedMs)]));

export const tickGame = (state: GameState, elapsedMs: number): GameState => {
  if (state.status !== "playing") return state;

  const previousElapsedGameMs = state.gameDurationMs - state.remainingGameMs;
  const remainingGameMs = Math.max(0, state.remainingGameMs - elapsedMs);
  const elapsedGameMs = state.gameDurationMs - remainingGameMs;
  const designElapsedMs = elapsedGameMs * (GAME_DURATION_MS / state.gameDurationMs);
  const stage = getStageDesign(state.modifiers.level);
  let activeEvent = state.activeEvent;
  let eventRemainingMs = Math.max(0, state.eventRemainingMs - elapsedMs);
  let nextEventInMs = state.nextEventInMs - elapsedMs;
  let eventMessage: string | null = null;
  if (activeEvent && eventRemainingMs <= 0) activeEvent = null;
  if (!activeEvent && stage.events.length > 0 && nextEventInMs <= 0) {
    activeEvent = chooseStageEvent(stage);
    eventRemainingMs = 8_000;
    nextEventInMs = stage.eventIntervalMs;
    if (activeEvent) eventMessage = eventCopy[activeEvent];
  }
  const progress = progressWorkers(state, elapsedMs);
  const activeWorkers = progress.workers.filter((worker) => worker.job).length;
  const isCooling = state.coolingRemainingMs > 0;
  const coolingRemainingMs = Math.max(0, state.coolingRemainingMs - elapsedMs);
  const eventHeat = activeEvent === "heat" ? elapsedMs * 0.003 : 0;
  const temperatureDelta = isCooling ? -elapsedMs * 0.01 * state.modifiers.coolingMultiplier : activeWorkers * elapsedMs * 0.0012 - elapsedMs * 0.001 + eventHeat;
  const temperature = Math.min(100, Math.max(38, state.temperature + temperatureDelta));

  const isDemo = state.gameDurationMs < GAME_DURATION_MS;
  const demoArrivalInterval = isDemo ? getDemoJobArrivalIntervalMs(elapsedGameMs) : null;
  const previousDemoArrivalInterval = isDemo ? getDemoJobArrivalIntervalMs(previousElapsedGameMs) : null;
  const enteredNewDemoPhase = demoArrivalInterval !== null && demoArrivalInterval !== previousDemoArrivalInterval;
  let nextJobInMs = enteredNewDemoPhase
    ? demoArrivalInterval
    : state.nextJobInMs - elapsedMs * (!isDemo && activeEvent === "rush" ? 1.8 : 1);
  if (demoArrivalInterval !== null && !enteredNewDemoPhase) nextJobInMs = Math.min(nextJobInMs, demoArrivalInterval);
  let waitingJobs = ageWaitingJobs(state.waitingJobs, elapsedMs);
  if (progress.spawnedJobs > 0) {
    waitingJobs = [...waitingJobs, ...Array.from({ length: progress.spawnedJobs }, () => createJob(elapsedGameMs, Math.random, state.modifiers.jobDurationMultiplier, state.modifiers.bonusTimeMultiplier, state.modifiers.level))];
  }
  if (nextJobInMs <= 0) {
    waitingJobs = [...waitingJobs, createJob(elapsedGameMs, Math.random, state.modifiers.jobDurationMultiplier, state.modifiers.bonusTimeMultiplier, state.modifiers.level)];
    nextJobInMs = demoArrivalInterval ?? (getJobArrivalIntervalMs(designElapsedMs) * state.modifiers.arrivalIntervalMultiplier * stage.specialArrivalMultiplier);
  }

  const queueLimit = activeEvent === "memoryPressure" ? 16 : GAME_OVER_JOB_COUNT - 1;
  const lost = waitingJobs.length > queueLimit;
  const won = remainingGameMs <= 0;
  return {
    ...state,
    status: lost ? "lost" : won ? "won" : "playing",
    remainingGameMs,
    nextJobInMs,
    waitingJobs,
    workers: progress.workers,
    score: state.score + progress.gainedScore,
    completedJobs: state.completedJobs + progress.completedJobs,
    bonusJobs: state.bonusJobs + progress.bonusJobs,
    temperature,
    maxTemperature: Math.max(state.maxTemperature, temperature),
    activeEvent,
    eventRemainingMs,
    nextEventInMs,
    coolingRemainingMs,
    expiredJobs: state.expiredJobs,
    skillCooldowns: progressCooldowns(state.skillCooldowns, elapsedMs),
    message: lost ? "처리하지 못한 작업이 너무 많이 쌓였습니다." : eventMessage ?? (progress.completedJobs ? "작업 완료! 점수를 얻었습니다." : state.message),
  };
};

export const assignJob = (state: GameState, jobId: string, workerId: number): GameState => {
  if (state.status !== "playing") return state;
  const job = state.waitingJobs.find((item) => item.id === jobId);
  const worker = state.workers.find((item) => item.id === workerId);
  if (!job || !worker || worker.job || (job.requiredWorkerId !== undefined && job.requiredWorkerId !== workerId) || (state.activeEvent === "coreFailure" && workerId === state.workers.length - 1)) return state;
  return {
    ...state,
    waitingJobs: state.waitingJobs.filter((item) => item.id !== jobId),
    workers: state.workers.map((item) => (item.id === workerId ? { ...item, job: { ...job, bonusEligible: job.deadlineMs > 0 } } : item)),
    temperature: Math.min(100, state.temperature + (job.heatOnAssign ?? 0)),
    message: job.deadlineMs > 0 ? `${job.name} 작업을 처리합니다. 완료하면 보너스 점수를 얻습니다.` : `${job.name} 작업을 처리합니다.`,
  };
};

export const togglePause = (state: GameState): GameState => {
  if (state.status === "playing") return { ...state, status: "paused", message: "게임을 잠시 멈췄습니다." };
  if (state.status === "paused") return { ...state, status: "playing", message: "다시 시작합니다." };
  return state;
};

export const activateCooling = (state: GameState): GameState => {
  if (state.status !== "playing" || state.coolingRemainingMs > 0 || state.activeEvent === "coolingLock") return state;
  return { ...state, coolingRemainingMs: COOLING_DURATION_MS, message: "냉각 모드가 작동합니다." };
};

export const activateSkill = (state: GameState, skillId: string): GameState => {
  if (state.status !== "playing" || (state.skillCooldowns[skillId] ?? 0) > 0) return state;
  if (skillId === "skill-overclock") {
    return { ...state, workers: state.workers.map((worker) => worker.job ? { ...worker, job: { ...worker.job, remainingMs: Math.max(0, worker.job.remainingMs - 1_800) } } : worker), temperature: Math.min(100, state.temperature + 7), skillCooldowns: { ...state.skillCooldowns, [skillId]: 15_000 }, message: "순간 가속! 처리 중인 작업을 빠르게 진행합니다." };
  }
  if (skillId === "skill-cleanup") {
    if (state.waitingJobs.length === 0) return state;
    return { ...state, waitingJobs: state.waitingJobs.slice(1), score: Math.max(0, state.score - 80), skillCooldowns: { ...state.skillCooldowns, [skillId]: 24_000 }, message: "오래된 작업 하나를 정리했습니다. 80점 감소!" };
  }
  if (skillId === "skill-shield") {
    return { ...state, nextJobInMs: state.nextJobInMs + 5_000, skillCooldowns: { ...state.skillCooldowns, [skillId]: 20_000 }, message: "입력 보호막! 다음 작업 도착을 5초 늦췄습니다." };
  }
  if (skillId === "skill-purge") {
    if (state.waitingJobs.length === 0) return state;
    return { ...state, waitingJobs: state.waitingJobs.slice(3), score: Math.max(0, state.score - 200), skillCooldowns: { ...state.skillCooldowns, [skillId]: 35_000 }, message: "대기열 정화! 오래된 작업을 최대 3개 정리했습니다." };
  }
  if (skillId === "skill-freeze") {
    return { ...state, nextJobInMs: state.nextJobInMs + 10_000, skillCooldowns: { ...state.skillCooldowns, [skillId]: 35_000 }, message: "입력 동결! 다음 작업 도착을 10초 늦췄습니다." };
  }
  if (skillId === "skill-repair") {
    if (!state.activeEvent) return state;
    return { ...state, activeEvent: null, eventRemainingMs: 0, skillCooldowns: { ...state.skillCooldowns, [skillId]: 45_000 }, message: "긴급 복구! 현재 장애를 즉시 해결했습니다." };
  }
  return state;
};

export const waitingStatus = (count: number) => {
  if (count >= WAITING_JOB_LIMIT) return "critical";
  if (count >= 15) return "danger";
  if (count >= 10) return "warning";
  return "stable";
};
