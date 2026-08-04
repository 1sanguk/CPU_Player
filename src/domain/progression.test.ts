import { describe, expect, it } from "vitest";
import { calculateEarnedCoins, createGameModifiers, getPlayerLevel } from "./progression";
import { createPlayer } from "../infrastructure/playerDefaults";

describe("플레이어 성장", () => {
  it("누적 코인 1,000개마다 레벨이 오르고 50에서 멈춘다", () => {
    expect(getPlayerLevel(0)).toBe(1);
    expect(getPlayerLevel(999)).toBe(1);
    expect(getPlayerLevel(1_000)).toBe(2);
    expect(getPlayerLevel(49_000)).toBe(50);
    expect(getPlayerLevel(100_000)).toBe(50);
  });

  it("점수 코인과 5분 생존 보너스를 높여 지급한다", () => {
    expect(calculateEarnedCoins(6_000, false)).toBe(1_000);
    expect(calculateEarnedCoins(6_000, true)).toBe(1_600);
  });

  it("레벨이 높아지면 작업 도착 간격이 짧아진다", () => {
    const player = { ...createPlayer("1", "player"), lifetimeCoins: 6_000 };
    expect(createGameModifiers(player).arrivalIntervalMultiplier).toBeLessThan(1);
  });

  it("레벨 50에서는 작업이 두 배 자주 오고 처리 시간이 50% 증가한다", () => {
    const player = { ...createPlayer("1", "player"), lifetimeCoins: 49_000 };
    const modifiers = createGameModifiers(player);
    expect(modifiers.arrivalIntervalMultiplier).toBe(0.5);
    expect(modifiers.jobDurationMultiplier).toBe(1.5);
  });

  it("장비 효과가 처리 속도와 보너스 시간에 적용된다", () => {
    const base = createPlayer("1", "player");
    const equipped = { ...base, equippedTheme: "violet", purchasedItems: [...base.purchasedItems, "process-glass", "thread-ring"] };
    const modifiers = createGameModifiers(equipped);
    expect(modifiers.processingSpeedMultiplier).toBeGreaterThan(1);
    expect(modifiers.bonusTimeMultiplier).toBeGreaterThan(1);
  });

  it("최종 CPU와 고급 모듈 효과가 새 게임 배율에 적용된다", () => {
    const base = createPlayer("1", "player");
    const equipped = { ...base, equippedTheme: "singularity", purchasedItems: [...base.purchasedItems, "process-oracle", "thread-cryo"] };
    const modifiers = createGameModifiers(equipped);
    expect(modifiers.processingSpeedMultiplier).toBeGreaterThanOrEqual(1.4);
    expect(modifiers.coolingMultiplier).toBeGreaterThan(1.5);
    expect(modifiers.scoreMultiplier).toBeGreaterThan(1.2);
  });
});
