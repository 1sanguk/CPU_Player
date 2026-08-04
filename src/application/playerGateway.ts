import type { GameResultSummary, LoginCredentials, LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";

export interface PlayerGateway {
  loginOrCreate(credentials: LoginCredentials): Promise<LoginResult>;
  saveGameResult(player: Player, result: GameResultSummary): Promise<Player>;
  updateSettings(playerId: string, settings: PlayerSettings): Promise<void>;
  markAchievementsSeen(player: Player): Promise<Player>;
  buyItem(player: Player, itemId: string, price: number, equipTarget?: "theme" | "avatar"): Promise<Player>;
  getRanking(): Promise<RankingEntry[]>;
  logout(): Promise<void>;
}
