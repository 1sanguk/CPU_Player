import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PlayerGateway } from "../application/playerGateway";
import type { LoginCredentials, LoginResult, Player, PlayerSettings, RankingEntry } from "../domain/types";
import { createPlayer, withDefaultSettings } from "./playerDefaults";

type ProfileRow = {
  id: string;
  username: string;
  high_score: number;
  high_score_achieved_at: string | null;
  coins: number;
  lifetime_coins: number;
  purchased_items: string[];
  equipped_theme: string;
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
  settings: withDefaultSettings(row.settings),
});

const accountEmail = (username: string) => `${username.trim().toLowerCase()}@cpu-player.local`;

export class SupabasePlayerGateway implements PlayerGateway {
  private readonly client: SupabaseClient;

  constructor(url: string, publishableKey: string) {
    this.client = createClient(url, publishableKey);
  }

  async loginOrCreate({ username, password, captchaToken }: LoginCredentials): Promise<LoginResult> {
    const normalized = username.trim().toLowerCase();
    if (!/^[a-z0-9가-힣_-]{3,16}$/i.test(normalized) || password.length < 4) {
      return { status: "invalidInput", message: "아이디는 3~16자, 비밀번호는 4자 이상 입력해 주세요." };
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
    if (authResult.error || !user) return { status: "invalidPassword" };

    let { data: profile } = await this.client.from("profiles").select("*").eq("id", user.id).maybeSingle<ProfileRow>();
    if (!profile) {
      const fallback = createPlayer(user.id, normalized);
      const inserted = await this.client.from("profiles").upsert(this.toRow(fallback)).select("*").single<ProfileRow>();
      if (inserted.error) throw inserted.error;
      profile = inserted.data;
    }
    return { status: "loggedIn", player: toPlayer(profile), created };
  }

  async saveGameResult(player: Player, score: number, earnedCoins: number): Promise<Player> {
    const isHighScore = score > player.highScore;
    const updated = {
      ...player,
      highScore: isHighScore ? score : player.highScore,
      highScoreAchievedAt: isHighScore ? new Date().toISOString() : player.highScoreAchievedAt,
      coins: player.coins + earnedCoins,
      lifetimeCoins: player.lifetimeCoins + earnedCoins,
    };
    const response = await this.client.from("profiles").update(this.toRow(updated)).eq("id", player.id).select("*").single<ProfileRow>();
    if (response.error) throw response.error;
    return toPlayer(response.data);
  }

  async updateSettings(playerId: string, settings: PlayerSettings): Promise<void> {
    const { error } = await this.client.from("profiles").update({ settings }).eq("id", playerId);
    if (error) throw error;
  }

  async buyItem(player: Player, itemId: string, price: number, equipTheme = false): Promise<Player> {
    const purchased = player.purchasedItems.includes(itemId);
    if (!purchased && player.coins < price) throw new Error("코인이 부족합니다.");
    const updated = {
      ...player,
      coins: purchased ? player.coins : player.coins - price,
      purchasedItems: purchased ? player.purchasedItems : [...player.purchasedItems, itemId],
      equippedTheme: equipTheme ? itemId : player.equippedTheme,
    };
    const response = await this.client.from("profiles").update(this.toRow(updated)).eq("id", player.id).select("*").single<ProfileRow>();
    if (response.error) throw response.error;
    return toPlayer(response.data);
  }

  async getRanking(): Promise<RankingEntry[]> {
    const response = await this.client
      .from("profiles")
      .select("id, username, high_score, high_score_achieved_at")
      .order("high_score", { ascending: false })
      .order("high_score_achieved_at", { ascending: true })
      .limit(10);
    if (response.error) throw response.error;
    return (response.data as Pick<ProfileRow, "id" | "username" | "high_score" | "high_score_achieved_at">[]).map((row) => ({
      id: row.id,
      username: row.username,
      highScore: row.high_score,
      highScoreAchievedAt: row.high_score_achieved_at,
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
      settings: player.settings,
    };
  }
}
