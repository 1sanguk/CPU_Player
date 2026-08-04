import type { GameModifiers, Player } from "./types";

export const COINS_PER_LEVEL = 1_000;
export const MAX_LEVEL = 50;

export const getPlayerLevel = (lifetimeCoins: number) => Math.min(MAX_LEVEL, Math.floor(lifetimeCoins / COINS_PER_LEVEL) + 1);
export const getNextLevelCoins = (level: number) => level >= MAX_LEVEL ? null : level * COINS_PER_LEVEL;

export const createGameModifiers = (player: Player): GameModifiers => {
  const level = getPlayerLevel(player.lifetimeCoins);
  const difficultyStep = level - 1;
  const growth = difficultyStep / (MAX_LEVEL - 1);
  let processingSpeedMultiplier = 1;
  let bonusTimeMultiplier = 1;
  let scoreMultiplier = 1 + growth * 0.5;
  let coolingMultiplier = 1;

  if (player.equippedTheme === "ember") { processingSpeedMultiplier *= 1.08; coolingMultiplier *= 1.15; }
  if (player.equippedTheme === "violet") { processingSpeedMultiplier *= 1.15; scoreMultiplier *= 1.08; }
  if (player.equippedTheme === "frost") { processingSpeedMultiplier *= 1.1; coolingMultiplier *= 1.4; }
  if (player.equippedTheme === "solar") { processingSpeedMultiplier *= 1.2; scoreMultiplier *= 1.15; coolingMultiplier *= 0.9; }
  if (player.equippedTheme === "singularity") { processingSpeedMultiplier *= 1.3; scoreMultiplier *= 1.2; coolingMultiplier *= 1.25; }
  if (player.purchasedItems.includes("process-glass")) bonusTimeMultiplier *= 1.12;
  if (player.purchasedItems.includes("process-pulse")) scoreMultiplier *= 1.12;
  if (player.purchasedItems.includes("process-retro")) bonusTimeMultiplier *= 1.08;
  if (player.purchasedItems.includes("process-cache")) { processingSpeedMultiplier *= 1.07; scoreMultiplier *= 1.05; }
  if (player.purchasedItems.includes("process-oracle")) { bonusTimeMultiplier *= 1.15; scoreMultiplier *= 1.08; }
  if (player.purchasedItems.includes("thread-ring")) processingSpeedMultiplier *= 1.06;
  if (player.purchasedItems.includes("thread-grid")) coolingMultiplier *= 1.2;
  if (player.purchasedItems.includes("thread-quantum")) processingSpeedMultiplier *= 1.12;
  if (player.purchasedItems.includes("thread-nano")) { processingSpeedMultiplier *= 1.1; bonusTimeMultiplier *= 1.06; }
  if (player.purchasedItems.includes("thread-cryo")) { processingSpeedMultiplier *= 1.08; coolingMultiplier *= 1.3; }

  return {
    level,
    arrivalIntervalMultiplier: 1 - growth * 0.5,
    processingSpeedMultiplier,
    jobDurationMultiplier: 1 + growth * 0.5,
    bonusTimeMultiplier,
    scoreMultiplier,
    coolingMultiplier,
  };
};

export const calculateEarnedCoins = (score: number, won: boolean) =>
  Math.floor(score / 6) + (won ? 600 : 0);

export const defaultGameModifiers: GameModifiers = {
  level: 1,
  arrivalIntervalMultiplier: 1,
  processingSpeedMultiplier: 1,
  jobDurationMultiplier: 1,
  bonusTimeMultiplier: 1,
  scoreMultiplier: 1,
  coolingMultiplier: 1,
};
