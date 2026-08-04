import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PlayerGateway } from "../application/playerGateway";
import type { GameResultSummary, LoginCredentials, LoginResult, Player, PlayerSettings, PlayerStats, RankingEntry } from "../domain/types";
import { createPlayer, defaultPlayerStats, withDefaultSettings } from "./playerDefaults";
import { unlockAchievements } from "../domain/achievementCatalog";

type ProfileRow = {
  id: string;
  username: string;
  high_score: number;
  high_score_achieved_at: string | null;
  coins: number;
  lifetime_coins: number;
  purchased_items: string[];
  equipped_theme: string;
  equipped_avatar: string | null;
  achievement_ids: string[] | null;
  seen_achievement_ids: string[] | null;
  stats: Partial<PlayerStats> | null;
  settings: PlayerSettings;
};

const toPlayer = (row: ProfileRow): Player => ({
  id: row.id,
  username: row.username,
  highScore: row.high_score,
  highScoreAchievedAt: row.high_score_achieved_at,
  coins: row.coins,
  lifetimeCoins: row.lifetime_coins ?? 0,
  purchasedItems: row.purchased_items,
  equippedTheme: row.equipped_theme,
  equippedAvatar: row.equipped_avatar ?? "avatar-001",
  achievementIds: row.achievement_ids ?? [],
  seenAchievementIds: row.seen_achievement_ids ?? [],
  stats: { ...defaultPlayerStats, ...row.stats },
  settings: withDefaultSettings(row.settings),
});

const accountEmail = (username: string) => {
  const normalized = username.trim().toLowerCase();
  const safeId = /^[a-z0-9_-]+$/.test(normalized)
    ? normalized
    : `u_${Array.from(new TextEncoder().encode(normalized), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  return `${safeId}@users.cpu-player.app`;
};

export class SupabasePlayerGateway implements PlayerGateway {
  private readonly client: SupabaseClient;

  constructor(url: string, publishableKey: string) {
    this.client = createClient(url, publishableKey);
  }

  async loginOrCreate({ username, password, captchaToken }: LoginCredentials): Promise<LoginResult> {
    const normalized = username.trim().toLowerCase();
    if (!/^[a-z0-9가-힣_-]{3,16}$/i.test(normalized) || password.length < 6) {
      return { status: "invalidInput", message: "아이디는 3~16자, 비밀번호는 6자 이상 입력해 주세요." };
    }

    if (!captchaToken) return { status: "captchaRequired" };
    const lookup = await this.client.from("profiles").select("id").eq("username", normalized).maybeSingle<{ id: string }>();
    if (lookup.error) throw lookup.error;

    const email = accountEmail(normalized);
    const existingAccount = Boolean(lookup.data);
    const authResult = existingAccount
      ? await this.client.auth.signInWithPassword({ email, password, options: { captchaToken } })
      : await this.client.auth.signUp({ email, password, options: { data: { username: normalized }, captchaToken } });
    const created = !existingAccount;
    const user = authResult.data.user;
    if (authResult.error || !user) {
      if (authResult.error?.code === "captcha_failed") return { status: "captchaRequired" };
      if (!existingAccount) return { status: "invalidInput", message: `새 계정을 만들지 못했습니다. ${authResult.error?.message ?? "입력 내용을 확인해 주세요."}` };
      return { status: "invalidPassword" };
    }

    let { data: profile } = await this.client.from("profiles").select("*").eq("id", user.id).maybeSingle<ProfileRow>();
    if (!profile) {
      const fallback = createPlayer(user.id, normalized);
      const inserted = await this.client.from("profiles").upsert(this.toRow(fallback)).select("*").single<ProfileRow>();
      if (inserted.error) throw inserted.error;
      profile = inserted.data;
    }
    return { status: "loggedIn", player: toPlayer(profile), created };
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
    const response = await this.client.from("profiles").update(this.toRow(updated)).eq("id", player.id).select("*").single<ProfileRow>();
    if (response.error) throw response.error;
    return toPlayer(response.data);
  }

  async updateSettings(playerId: string, settings: PlayerSettings): Promise<void> {
    const { error } = await this.client.from("profiles").update({ settings }).eq("id", playerId);
    if (error) throw error;
  }

  async markAchievementsSeen(player: Player): Promise<Player> {
    const seenAchievementIds = [...player.achievementIds];
    const response = await this.client.from("profiles").update({ seen_achievement_ids: seenAchievementIds }).eq("id", player.id).select("*").single<ProfileRow>();
    if (response.error) throw response.error;
    return toPlayer(response.data);
  }

  async buyItem(player: Player, itemId: string, price: number, equipTarget?: "theme" | "avatar"): Promise<Player> {
    const purchased = player.purchasedItems.includes(itemId);
    if (!purchased && player.coins < price) throw new Error("코인이 부족합니다.");
    const updated = unlockAchievements({
      ...player,
      coins: purchased ? player.coins : player.coins - price,
      purchasedItems: purchased ? player.purchasedItems : [...player.purchasedItems, itemId],
      equippedTheme: equipTarget === "theme" ? itemId : player.equippedTheme,
      equippedAvatar: equipTarget === "avatar" ? itemId : player.equippedAvatar,
    });
    const response = await this.client.from("profiles").update(this.toRow(updated)).eq("id", player.id).select("*").single<ProfileRow>();
    if (response.error) throw response.error;
    return toPlayer(response.data);
  }

  async getRanking(): Promise<RankingEntry[]> {
    const response = await this.client
      .from("profiles")
      .select("id, username, high_score, high_score_achieved_at, equipped_avatar")
      .order("high_score", { ascending: false })
      .order("high_score_achieved_at", { ascending: true })
      .limit(10);
    if (response.error) throw response.error;
    return (response.data as Pick<ProfileRow, "id" | "username" | "high_score" | "high_score_achieved_at" | "equipped_avatar">[]).map((row) => ({
      id: row.id,
      username: row.username,
      highScore: row.high_score,
      highScoreAchievedAt: row.high_score_achieved_at,
      equippedAvatar: row.equipped_avatar ?? "avatar-001",
    }));
  }

  async logout(): Promise<void> {
    await this.client.auth.signOut();
  }

  private toRow(player: Player) {
    return {
      id: player.id,
      username: player.username,
      high_score: player.highScore,
      high_score_achieved_at: player.highScoreAchievedAt,
      coins: player.coins,
      lifetime_coins: player.lifetimeCoins,
      purchased_items: player.purchasedItems,
      equipped_theme: player.equippedTheme,
      equipped_avatar: player.equippedAvatar,
      achievement_ids: player.achievementIds,
      seen_achievement_ids: player.seenAchievementIds,
      stats: player.stats,
      settings: player.settings,
    };
  }
}
