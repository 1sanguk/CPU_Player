import type { PlayerGateway } from "../application/playerGateway";
import { LocalPlayerGateway } from "./localPlayerGateway";
import { SupabasePlayerGateway } from "./supabasePlayerGateway";

export const createPlayerGateway = (): { gateway: PlayerGateway; isOnline: boolean; captchaSiteKey?: string } => {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  const captchaSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
  if (url && key) return { gateway: new SupabasePlayerGateway(url, key), isOnline: true, captchaSiteKey };
  return { gateway: new LocalPlayerGateway(), isOnline: false };
};
