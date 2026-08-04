import type { PlayerGateway } from "../application/playerGateway";
import type { GameResultSummary, LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";
import { unlockAchievements } from "../domain/achievementCatalog";
import { createPlayer, defaultPlayerStats, withDefaultSettings } from "./playerDefaults";

const GUEST_STORAGE_KEY = "cpu-player-guest-session";

const readGuestPlayer = (): Player => {
  const stored = sessionStorage.getItem(GUEST_STORAGE_KEY);
  if (!stored) return createPlayer("guest-session", "GUEST");
  try {
    const player = JSON.parse(stored) as Player;
    return { ...player, achievementIds: player.achievementIds ?? [], seenAchievementIds: player.seenAchievementIds ?? [], stats: { ...defaultPlayerStats, ...player.stats }, settings: withDefaultSettings(player.settings) };
  } catch {
    return createPlayer("guest-session", "GUEST");
  }
};

export class GuestPlayerGateway implements PlayerGateway {
  private player = readGuestPlayer();

  private save(player: Player) {
    this.player = player;
    sessionStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(player));
    return player;
  }

  getPlayer() { return this.player; }
  async loginOrCreate(): Promise<LoginResult> { return { status: "loggedIn", player: this.player, created: false }; }
  async saveGameResult(player: Player, result: GameResultSummary): Promise<Player> {
    const isHighScore = result.score > player.highScore;
    return this.save(unlockAchievements({ ...player, highScore: isHighScore ? result.score : player.highScore, highScoreAchievedAt: isHighScore ? new Date().toISOString() : player.highScoreAchievedAt, coins: player.coins + result.earnedCoins, lifetimeCoins: player.lifetimeCoins + result.earnedCoins, stats: { gamesPlayed: player.stats.gamesPlayed + 1, wins: player.stats.wins + (result.won ? 1 : 0), totalScore: player.stats.totalScore + result.score, totalCoinsEarned: player.stats.totalCoinsEarned + result.earnedCoins, totalJobsCompleted: player.stats.totalJobsCompleted + result.completedJobs, totalBonusJobs: player.stats.totalBonusJobs + result.bonusJobs, bestJobsCompleted: Math.max(player.stats.bestJobsCompleted, result.completedJobs) } }));
  }
  async updateSettings(_playerId: string, settings: PlayerSettings): Promise<void> { this.save({ ...this.player, settings }); }
  async markAchievementsSeen(player: Player): Promise<Player> { return this.save({ ...player, seenAchievementIds: [...player.achievementIds] }); }
  async buyItem(player: Player, itemId: string, price: number, equipTarget?: "theme" | "avatar"): Promise<Player> {
    if (!player.purchasedItems.includes(itemId) && player.coins < price) throw new Error("코인이 부족합니다.");
    return this.save(unlockAchievements({ ...player, coins: player.purchasedItems.includes(itemId) ? player.coins : player.coins - price, purchasedItems: player.purchasedItems.includes(itemId) ? player.purchasedItems : [...player.purchasedItems, itemId], equippedTheme: equipTarget === "theme" ? itemId : player.equippedTheme, equippedAvatar: equipTarget === "avatar" ? itemId : player.equippedAvatar }));
  }
  async getRanking(): Promise<RankingEntry[]> { return [{ id: this.player.id, username: this.player.username, highScore: this.player.highScore, highScoreAchievedAt: this.player.highScoreAchievedAt, equippedAvatar: this.player.equippedAvatar }]; }
  async logout(): Promise<void> { sessionStorage.removeItem(GUEST_STORAGE_KEY); this.player = createPlayer("guest-session", "GUEST"); }
}
