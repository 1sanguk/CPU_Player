const palettes = [
  ["#29dcff", "#07394a"], ["#ff9d3d", "#542712"], ["#bd7aff", "#35205a"], ["#75f0b2", "#164936"], ["#ff6f91", "#541d30"],
  ["#ffd34f", "#533e0b"], ["#8fa7ff", "#202d62"], ["#f28cff", "#55215b"], ["#82e8ff", "#174b62"], ["#e8f0f4", "#33434b"],
] as const;

const models = [
  ["Scout", "●"], ["Pixel", "◆"], ["Nova", "✦"], ["Orbit", "◎"], ["Hex", "⬡"], ["Byte", "▦"],
  ["Pulse", "⌁"], ["Core", "◉"], ["Glitch", "※"], ["Sentinel", "▲"], ["Quantum", "∞"], ["Kernel", "⌘"],
] as const;

export type AvatarDefinition = {
  id: string;
  name: string;
  price: number;
  primary: string;
  deep: string;
  symbol: string;
  pattern: number;
};

export const avatars: AvatarDefinition[] = Array.from({ length: 120 }, (_, index) => {
  const model = models[index % models.length];
  const palette = palettes[Math.floor(index / models.length) % palettes.length];
  return {
    id: `avatar-${String(index + 1).padStart(3, "0")}`,
    name: `${model[0]} ${String(index + 1).padStart(3, "0")}`,
    price: index === 0 ? 0 : 2_500 + Math.floor(index / 10) * 2_500 + (index % 10) * 500,
    primary: palette[0],
    deep: palette[1],
    symbol: model[1],
    pattern: index % 6,
  };
});

export const getAvatar = (id?: string | null) => avatars.find((avatar) => avatar.id === id) ?? avatars[0];
