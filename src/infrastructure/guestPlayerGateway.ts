import type { PlayerGateway } from "../application/playerGateway";
import type { LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";
import { createPlayer } from "./playerDefaults";

export class GuestPlayerGateway implements PlayerGateway {
  private player = createPlayer("guest-session", "GUEST");

  getPlayer() { return this.player; }
  async loginOrCreate(): Promise<LoginResult> { return { status: "loggedIn", player: this.player, created: false }; }
  async saveGameResult(): Promise<Player> { return this.player; }
  async updateSettings(_playerId: string, settings: PlayerSettings): Promise<void> { this.player = { ...this.player, settings }; }
  async markAchievementsSeen(player: Player): Promise<Player> { this.player = { ...player, seenAchievementIds: [...player.achievementIds] }; return this.player; }
  async buyItem(player: Player, itemId: string, price: number, equipTarget?: "theme" | "avatar"): Promise<Player> {
    if (!player.purchasedItems.includes(itemId) && player.coins < price) throw new Error("코인이 부족합니다.");
    this.player = { ...player, coins: player.purchasedItems.includes(itemId) ? player.coins : player.coins - price, purchasedItems: player.purchasedItems.includes(itemId) ? player.purchasedItems : [...player.purchasedItems, itemId], equippedTheme: equipTarget === "theme" ? itemId : player.equippedTheme, equippedAvatar: equipTarget === "avatar" ? itemId : player.equippedAvatar };
    return this.player;
  }
  async getRanking(): Promise<RankingEntry[]> { return []; }
  async logout(): Promise<void> { this.player = createPlayer("guest-session", "GUEST"); }
}
