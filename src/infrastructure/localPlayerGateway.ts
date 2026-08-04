import type { PlayerGateway } from "../application/playerGateway";
import type { LoginCredentials, LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";
import { createPlayer, withDefaultSettings } from "./playerDefaults";

type StoredPlayer = Player & { passwordDigest: string };

const STORAGE_KEY = "cpu-player-users-v1";
const readPlayers = (): StoredPlayer[] => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as StoredPlayer[];
const writePlayers = (players: StoredPlayer[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
const normalizeUsername = (username: string) => username.trim().toLowerCase();

const digestPassword = async (password: string): Promise<string> => {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
};

const publicPlayer = (stored: StoredPlayer): Player => {
  const player = { ...stored } as Partial<StoredPlayer>;
  delete player.passwordDigest;
  return { ...(player as Player), lifetimeCoins: player.lifetimeCoins ?? 0, settings: withDefaultSettings(player.settings) };
};

export class LocalPlayerGateway implements PlayerGateway {
  async loginOrCreate({ username, password, robotVerified }: LoginCredentials): Promise<LoginResult> {
    const normalized = normalizeUsername(username);
    if (!/^[a-z0-9가-힣_-]{3,16}$/i.test(normalized)) {
      return { status: "invalidInput", message: "아이디는 3~16자의 문자, 숫자, 밑줄로 입력해 주세요." };
    }
    if (password.length < 4) return { status: "invalidInput", message: "비밀번호는 4자 이상 입력해 주세요." };

    const passwordDigest = await digestPassword(password);
    const players = readPlayers();
    const existing = players.find((player) => player.username === normalized);
    if (existing) {
      if (existing.passwordDigest !== passwordDigest) return { status: "invalidPassword" };
      return { status: "loggedIn", player: publicPlayer(existing), created: false };
    }

    if (!robotVerified) return { status: "captchaRequired" };

    const stored: StoredPlayer = { ...createPlayer(crypto.randomUUID(), normalized), passwordDigest };
    writePlayers([...players, stored]);
    return { status: "loggedIn", player: publicPlayer(stored), created: true };
  }

  async saveGameResult(player: Player, score: number, earnedCoins: number): Promise<Player> {
    const isHighScore = score > player.highScore;
    const updated: Player = {
      ...player,
      highScore: isHighScore ? score : player.highScore,
      highScoreAchievedAt: isHighScore ? new Date().toISOString() : player.highScoreAchievedAt,
      coins: player.coins + earnedCoins,
      lifetimeCoins: player.lifetimeCoins + earnedCoins,
    };
    this.updatePlayer(updated);
    return updated;
  }

  async updateSettings(playerId: string, settings: PlayerSettings): Promise<void> {
    const player = readPlayers().find((item) => item.id === playerId);
    if (player) this.updatePlayer({ ...publicPlayer(player), settings });
  }

  async buyItem(player: Player, itemId: string, price: number, equipTheme = false): Promise<Player> {
    if (player.purchasedItems.includes(itemId)) {
      const equipped = equipTheme ? { ...player, equippedTheme: itemId } : player;
      this.updatePlayer(equipped);
      return equipped;
    }
    if (player.coins < price) throw new Error("코인이 부족합니다.");
    const updated = {
      ...player,
      coins: player.coins - price,
      purchasedItems: [...player.purchasedItems, itemId],
      equippedTheme: equipTheme ? itemId : player.equippedTheme,
    };
    this.updatePlayer(updated);
    return updated;
  }

  async getRanking(): Promise<RankingEntry[]> {
    return readPlayers()
      .map(({ id, username, highScore, highScoreAchievedAt }) => ({ id, username, highScore, highScoreAchievedAt }))
      .sort((a, b) => b.highScore - a.highScore || (a.highScoreAchievedAt ?? "").localeCompare(b.highScoreAchievedAt ?? ""))
      .slice(0, 10);
  }

  async logout(): Promise<void> {}

  private updatePlayer(player: Player) {
    const players = readPlayers();
    writePlayers(players.map((stored) => (stored.id === player.id ? { ...player, passwordDigest: stored.passwordDigest } : stored)));
  }
}
