import type { PlayerGateway } from "../application/playerGateway";
import type { GameResultSummary, LoginCredentials, LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";
import { createPlayer, defaultPlayerStats, withDefaultSettings } from "./playerDefaults";
import { unlockAchievements } from "../domain/achievementCatalog";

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
  return { ...(player as Player), lifetimeCoins: player.lifetimeCoins ?? 0, equippedAvatar: player.equippedAvatar ?? "avatar-001", achievementIds: player.achievementIds ?? [], seenAchievementIds: player.seenAchievementIds ?? [], stats: { ...defaultPlayerStats, ...player.stats }, settings: withDefaultSettings(player.settings) };
};

export class LocalPlayerGateway implements PlayerGateway {
  async loginOrCreate({ username, password, robotVerified }: LoginCredentials): Promise<LoginResult> {
    const normalized = normalizeUsername(username);
    if (!/^[a-z0-9가-힣_-]{3,16}$/i.test(normalized)) {
      return { status: "invalidInput", message: "아이디는 3~16자의 문자, 숫자, 밑줄로 입력해 주세요." };
    }
    if (password.length < 6) return { status: "invalidInput", message: "비밀번호는 6자 이상 입력해 주세요." };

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

  async saveGameResult(player: Player, result: GameResultSummary): Promise<Player> {
    const isHighScore = result.score > player.highScore;
    const updated = unlockAchievements({
      ...player,
      highScore: isHighScore ? result.score : player.highScore,
      highScoreAchievedAt: isHighScore ? new Date().toISOString() : player.highScoreAchievedAt,
      coins: player.coins + result.earnedCoins,
      lifetimeCoins: player.lifetimeCoins + result.earnedCoins,
      stats: { gamesPlayed: player.stats.gamesPlayed + 1, wins: player.stats.wins + (result.won ? 1 : 0), totalScore: player.stats.totalScore + result.score, totalCoinsEarned: player.stats.totalCoinsEarned + result.earnedCoins, totalJobsCompleted: player.stats.totalJobsCompleted + result.completedJobs, totalBonusJobs: player.stats.totalBonusJobs + result.bonusJobs, bestJobsCompleted: Math.max(player.stats.bestJobsCompleted, result.completedJobs) },
    });
    this.updatePlayer(updated);
    return updated;
  }

  async updateSettings(playerId: string, settings: PlayerSettings): Promise<void> {
    const player = readPlayers().find((item) => item.id === playerId);
    if (player) this.updatePlayer({ ...publicPlayer(player), settings });
  }

  async markAchievementsSeen(player: Player): Promise<Player> {
    const updated = { ...player, seenAchievementIds: [...player.achievementIds] };
    this.updatePlayer(updated);
    return updated;
  }

  async buyItem(player: Player, itemId: string, price: number, equipTarget?: "theme" | "avatar"): Promise<Player> {
    if (player.purchasedItems.includes(itemId)) {
      const equipped = unlockAchievements({ ...player, ...(equipTarget === "theme" ? { equippedTheme: itemId } : {}), ...(equipTarget === "avatar" ? { equippedAvatar: itemId } : {}) });
      this.updatePlayer(equipped);
      return equipped;
    }
    if (player.coins < price) throw new Error("코인이 부족합니다.");
    const updated = unlockAchievements({
      ...player,
      coins: player.coins - price,
      purchasedItems: [...player.purchasedItems, itemId],
      equippedTheme: equipTarget === "theme" ? itemId : player.equippedTheme,
      equippedAvatar: equipTarget === "avatar" ? itemId : player.equippedAvatar,
    });
    this.updatePlayer(updated);
    return updated;
  }

  async getRanking(): Promise<RankingEntry[]> {
    return readPlayers()
      .map(({ id, username, highScore, highScoreAchievedAt, equippedAvatar }) => ({ id, username, highScore, highScoreAchievedAt, equippedAvatar: equippedAvatar ?? "avatar-001" }))
      .sort((a, b) => b.highScore - a.highScore || (a.highScoreAchievedAt ?? "").localeCompare(b.highScoreAchievedAt ?? ""))
      .slice(0, 10);
  }

  async logout(): Promise<void> {}

  private updatePlayer(player: Player) {
    const players = readPlayers();
    writePlayers(players.map((stored) => (stored.id === player.id ? { ...player, passwordDigest: stored.passwordDigest } : stored)));
  }
}
