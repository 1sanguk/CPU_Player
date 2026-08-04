import type { KeyBindings, Player, PlayerSettings } from "../domain/types";

export const defaultKeyBindings: KeyBindings = {
  job1: "1", job2: "2", job3: "3", job4: "4", job5: "5", job6: "6", job7: "7", job8: "8", job9: "9",
  worker1: "q", worker2: "w", worker3: "e", worker4: "r",
  cooling: " ", pause: "p", mute: "m", help: "?", dock: "b",
};

export const defaultSettings: PlayerSettings = {
  bgmEnabled: true,
  soundEnabled: true,
  screenShakeEnabled: true,
  volume: 70,
  keyBindings: defaultKeyBindings,
};

export const withDefaultSettings = (settings?: Partial<PlayerSettings>): PlayerSettings => ({
  ...defaultSettings,
  ...settings,
  keyBindings: { ...defaultKeyBindings, ...settings?.keyBindings },
});

export const createPlayer = (id: string, username: string): Player => ({
  id,
  username,
  highScore: 0,
  highScoreAchievedAt: null,
  coins: 300,
  lifetimeCoins: 0,
  purchasedItems: ["neon-blue"],
  equippedTheme: "neon-blue",
  settings: defaultSettings,
});
