import { describe, expect, it } from "vitest";
import { activateSkill, assignJob, createInitialGameState, tickGame, togglePause } from "./gameRules";
import { getDemoJobArrivalIntervalMs } from "./config";
import type { Job } from "./types";

const jobs = (count: number): Job[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `job-${index}`,
    arrivalOrder: index,
    name: "테스트 작업",
    icon: "T",
    durationMs: 1_000,
    remainingMs: 1_000,
    deadlineMs: 10_000,
    importance: "normal",
    score: 100,
  }));

describe("게임 규칙", () => {
  it("2분 데모는 30초 구간마다 작업 도착 간격을 빠르게 줄인다", () => {
    expect(getDemoJobArrivalIntervalMs(29_999)).toBe(4_500);
    expect(getDemoJobArrivalIntervalMs(30_000)).toBe(3_000);
    expect(getDemoJobArrivalIntervalMs(60_000)).toBe(2_000);
    expect(getDemoJobArrivalIntervalMs(90_000)).toBe(1_000);
  });

  it("데모가 90초 구간에 진입하면 진행 중인 도착 타이머도 즉시 1초 이하로 줄인다", () => {
    const state = { ...createInitialGameState(undefined, 120_000), remainingGameMs: 30_100, nextJobInMs: 1_700, waitingJobs: jobs(3) };
    const next = tickGame(state, 200);
    expect(next.nextJobInMs).toBeLessThanOrEqual(1_000);
  });

  it("데모 구간이 바뀌면 이전 타이머를 이어가지 않고 새 간격으로 정확히 재설정한다", () => {
    const beforeThirtySeconds = { ...createInitialGameState(undefined, 120_000), remainingGameMs: 90_100, nextJobInMs: 2_500, waitingJobs: jobs(3) };
    expect(tickGame(beforeThirtySeconds, 200).nextJobInMs).toBe(3_000);

    const beforeSixtySeconds = { ...createInitialGameState(undefined, 120_000), remainingGameMs: 60_100, nextJobInMs: 2_500, waitingJobs: jobs(3) };
    expect(tickGame(beforeSixtySeconds, 200).nextJobInMs).toBe(2_000);

    const beforeNinetySeconds = { ...createInitialGameState(undefined, 120_000), remainingGameMs: 30_100, nextJobInMs: 2_500, waitingJobs: jobs(3) };
    expect(tickGame(beforeNinetySeconds, 200).nextJobInMs).toBe(1_000);
  });

  it("데모 시작 작업 타이머는 첫 구간과 같은 4.5초다", () => {
    expect(createInitialGameState(undefined, 120_000).nextJobInMs).toBe(4_500);
  });

  it("대기 작업 20개에서는 게임이 계속된다", () => {
    const state = { ...createInitialGameState(), waitingJobs: jobs(20), nextJobInMs: 5_000 };
    expect(tickGame(state, 10).status).toBe("playing");
  });

  it("대기 작업 21개에서는 게임 오버가 된다", () => {
    const state = { ...createInitialGameState(), waitingJobs: jobs(21), nextJobInMs: 5_000 };
    expect(tickGame(state, 10).status).toBe("lost");
  });

  it("처리 중인 작업은 대기 작업 수에서 제외된다", () => {
    const initial = { ...createInitialGameState(), waitingJobs: jobs(20), nextJobInMs: 5_000 };
    const assigned = assignJob(initial, "job-0", 0);
    expect(assigned.waitingJobs).toHaveLength(19);
    expect(assigned.workers[0].job?.id).toBe("job-0");
  });

  it("일시정지 중에는 타이머가 진행되지 않는다", () => {
    const paused = togglePause(createInitialGameState());
    expect(tickGame(paused, 1_000)).toEqual(paused);
  });

  it("도착 타이머가 0이 되면 작업을 한 번 추가하고 재설정한다", () => {
    const state = { ...createInitialGameState(), waitingJobs: jobs(2), nextJobInMs: 10 };
    const next = tickGame(state, 20);
    expect(next.waitingJobs).toHaveLength(3);
    expect(next.nextJobInMs).toBeGreaterThan(0);
  });

  it("보너스 시간이 0이 되어도 대기 작업은 사라지지 않는다", () => {
    const expiringJob = { ...jobs(1)[0], deadlineMs: 10 };
    const state = { ...createInitialGameState(), waitingJobs: [expiringJob], score: 100, nextJobInMs: 5_000 };
    const next = tickGame(state, 20);
    expect(next.waitingJobs).toHaveLength(1);
    expect(next.waitingJobs[0].deadlineMs).toBe(0);
    expect(next.score).toBe(100);
  });

  it("보너스 시간 안에 배치하면 완료할 때 50% 보너스 점수를 얻는다", () => {
    const initial = { ...createInitialGameState(), waitingJobs: jobs(1), nextJobInMs: 5_000 };
    const assigned = assignJob(initial, "job-0", 0);
    const completed = tickGame(assigned, 1_000);
    expect(completed.score).toBe(150);
  });

  it("입력 보호막은 다음 작업 도착을 5초 늦춘다", () => {
    const state = { ...createInitialGameState(), nextJobInMs: 1_000 };
    const next = activateSkill(state, "skill-shield");
    expect(next.nextJobInMs).toBe(6_000);
    expect(next.skillCooldowns["skill-shield"]).toBe(20_000);
  });

  it("대기열 정화는 오래된 작업을 최대 3개 제거한다", () => {
    const state = { ...createInitialGameState(), waitingJobs: jobs(5), score: 500 };
    const next = activateSkill(state, "skill-purge");
    expect(next.waitingJobs).toHaveLength(2);
    expect(next.score).toBe(300);
  });

  it("긴급 복구는 현재 장애를 즉시 끝낸다", () => {
    const state = { ...createInitialGameState(), activeEvent: "heat" as const, eventRemainingMs: 5_000 };
    const next = activateSkill(state, "skill-repair");
    expect(next.activeEvent).toBeNull();
    expect(next.eventRemainingMs).toBe(0);
  });
});
