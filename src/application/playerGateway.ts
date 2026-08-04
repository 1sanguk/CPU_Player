import type { LoginCredentials, LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";

export interface PlayerGateway {
  loginOrCreate(credentials: LoginCredentials): Promise<LoginResult>;
  saveGameResult(player: Player, score: number, earnedCoins: number): Promise<Player>;
  updateSettings(playerId: string, settings: PlayerSettings): Promise<void>;
  buyItem(player: Player, itemId: string, price: number, equipTheme?: boolean): Promise<Player>;
  getRanking(): Promise<RankingEntry[]>;
  logout(): Promise<void>;
}
