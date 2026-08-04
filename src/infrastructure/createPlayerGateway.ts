import type { PlayerGateway } from "../application/playerGateway";
import { LocalPlayerGateway } from "./localPlayerGateway";
import { SupabasePlayerGateway } from "./supabasePlayerGateway";

const isValidHttpUrl = (value?: string) => {
  if (!value) return false;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

const isConfiguredValue = (value?: string) => Boolean(value?.trim() && !value.includes("YOUR_"));

export const createPlayerGateway = (): { gateway: PlayerGateway; isOnline: boolean; captchaSiteKey?: string } => {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;
  const captchaSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
  if (isValidHttpUrl(url) && isConfiguredValue(key)) {
    return {
      gateway: new SupabasePlayerGateway(url!.trim(), key!.trim()),
      isOnline: true,
      captchaSiteKey: isConfiguredValue(captchaSiteKey) ? captchaSiteKey!.trim() : undefined,
    };
  }
  return { gateway: new LocalPlayerGateway(), isOnline: false };
};
