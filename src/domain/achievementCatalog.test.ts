import { describe, expect, it } from "vitest";
import { achievementValue, achievements, unlockAchievements } from "./achievementCatalog";
import { createPlayer } from "../infrastructure/playerDefaults";

describe("업적 시스템", () => {
  it("10개 계열에 각각 15개씩 총 150개 업적을 제공한다", () => {
    expect(achievements).toHaveLength(150);
    expect(new Set(achievements.map((item) => item.id)).size).toBe(150);
  });

  it("플레이 기록을 만족하면 해당 업적을 자동 해금한다", () => {
    const player = createPlayer("1", "player");
    const updated = unlockAchievements({ ...player, stats: { ...player.stats, gamesPlayed: 1 } });
    expect(updated.achievementIds).toContain("achievement-games-01");
  });

  it("상점 보유 아이템과 유저 레벨도 업적 진행도에 반영한다", () => {
    const player = { ...createPlayer("1", "player"), lifetimeCoins: 4_000, purchasedItems: ["a", "b", "c"] };
    expect(achievementValue(player, "level")).toBe(5);
    expect(achievementValue(player, "items")).toBe(3);
  });
});
