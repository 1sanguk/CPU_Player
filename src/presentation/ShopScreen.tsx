import { useState } from "react";
import { ArrowLeft, Check, Coins } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player } from "../domain/types";
import { avatars } from "../domain/avatarCatalog";
import { AvatarArt } from "./AvatarArt";
import { useLang } from "../i18n/LangContext";

type Props = { gateway: PlayerGateway; player: Player; onPlayerChange: (player: Player) => void; onBack: () => void; initialCategory?: Category };
type Category = "cpu" | "process" | "thread" | "skill" | "avatar";
type ShopItem = { id: string; category: Category; price: number; symbol: string; themeColors?: [string, string]; avatarId?: string };

const categoryIds: Category[] = ["cpu", "process", "thread", "skill", "avatar"];

const avatarItems: ShopItem[] = avatars.map((avatar) => ({
  id: avatar.id,
  category: "avatar",
  price: avatar.price,
  symbol: avatar.symbol,
  avatarId: avatar.id,
}));

const items: ShopItem[] = [
  { id: "neon-blue", category: "cpu", price: 0, symbol: "CPU", themeColors: ["#25d9ff", "#07506b"] },
  { id: "ember", category: "cpu", price: 12000, symbol: "CPU", themeColors: ["#ff9d3d", "#7b3217"] },
  { id: "violet", category: "cpu", price: 28000, symbol: "CPU", themeColors: ["#bd7aff", "#42247a"] },
  { id: "frost", category: "cpu", price: 48000, symbol: "ICE", themeColors: ["#7de8ff", "#164a76"] },
  { id: "solar", category: "cpu", price: 75000, symbol: "SUN", themeColors: ["#ffd34f", "#9a321a"] },
  { id: "singularity", category: "cpu", price: 120000, symbol: "∞", themeColors: ["#f0f0ff", "#321c66"] },
  { id: "process-glass", category: "process", price: 8000, symbol: "▧" },
  { id: "process-pulse", category: "process", price: 18000, symbol: "✦" },
  { id: "process-retro", category: "process", price: 32000, symbol: ">_" },
  { id: "process-cache", category: "process", price: 52000, symbol: "C" },
  { id: "process-oracle", category: "process", price: 82000, symbol: "◬" },
  { id: "thread-ring", category: "thread", price: 10000, symbol: "◎" },
  { id: "thread-grid", category: "thread", price: 24000, symbol: "⌗" },
  { id: "thread-quantum", category: "thread", price: 45000, symbol: "◉" },
  { id: "thread-nano", category: "thread", price: 70000, symbol: "N" },
  { id: "thread-cryo", category: "thread", price: 100000, symbol: "❄" },
  { id: "skill-overclock", category: "skill", price: 15000, symbol: "⚡" },
  { id: "skill-cleanup", category: "skill", price: 30000, symbol: "⌫" },
  { id: "skill-shield", category: "skill", price: 50000, symbol: "◈" },
  { id: "skill-purge", category: "skill", price: 75000, symbol: "⌧" },
  { id: "skill-freeze", category: "skill", price: 95000, symbol: "❄" },
  { id: "skill-repair", category: "skill", price: 130000, symbol: "✚" },
];

const allItems = [...items, ...avatarItems];

export function ShopScreen({ gateway, player, onPlayerChange, onBack, initialCategory = "cpu" }: Props) {
  const { t } = useLang();
  const ts = t.shop;
  const [category, setCategory] = useState<Category>(initialCategory);
  const [message, setMessage] = useState("");

  const getItemDisplay = (item: ShopItem) => {
    if (item.avatarId) {
      return { name: `Avatar ${item.id.slice(-3)}`, subtitle: ts.avatarSubtitle, bullets: ts.avatarBullets(item.id) };
    }
    const tr = ts.items[item.id];
    return tr ?? { name: item.id, subtitle: "", bullets: ["", "", ""] };
  };

  const select = async (item: ShopItem) => {
    const display = getItemDisplay(item);
    try {
      const equipTarget = item.category === "cpu" ? "theme" : item.category === "avatar" ? "avatar" : undefined;
      const updated = await gateway.buyItem(player, item.id, item.price, equipTarget);
      onPlayerChange(updated);
      setMessage(item.category === "cpu" || item.category === "avatar" ? ts.toastEquipped(display.name) : ts.toastBought(display.name));
    } catch (error) { setMessage(error instanceof Error ? error.message : ts.toastFailed); }
  };

  const visibleItems = allItems.filter((item) => item.category === category);
  const tabList = ts.categories.map((cat, i) => ({ ...cat, id: categoryIds[i] }));

  return (
    <section className="sub-screen shop-screen">
      <header className="sub-header">
        <button className="icon-button" onClick={onBack}><ArrowLeft /></button>
        <div><p className="eyebrow">SYSTEM PARTS MARKET</p><h1>CPU <span>{ts.title}</span></h1></div>
        <div className="coin-wallet"><Coins /> {player.coins.toLocaleString()}</div>
      </header>
      <div className="shop-tabs">
        {tabList.map((tab) => (
          <button className={category === tab.id ? "active" : ""} key={tab.id} onClick={() => setCategory(tab.id)}>
            <strong>{tab.label}</strong><small>{tab.description}</small>
          </button>
        ))}
      </div>
      <div className={`shop-grid expanded ${category === "avatar" ? "avatar-shop-grid" : ""}`}>
        {visibleItems.map((item) => {
          const owned = player.purchasedItems.includes(item.id);
          const equipable = item.category === "cpu" || item.category === "avatar";
          const equipped = item.category === "cpu" ? player.equippedTheme === item.id : item.category === "avatar" && player.equippedAvatar === item.id;
          const display = getItemDisplay(item);
          return (
            <article className={`theme-card panel ${equipped ? "equipped" : ""}`} key={item.id}>
              <div className="theme-preview" style={item.themeColors ? { background: `radial-gradient(circle at 50% 45%, ${item.themeColors[0]}, ${item.themeColors[1]} 40%, #071019 72%)` } : undefined}>
                {item.avatarId ? <AvatarArt avatarId={item.avatarId} size={88} /> : <div>{item.symbol}</div>}
              </div>
              <p className="panel-code">{category.toUpperCase()} MODULE</p>
              <h2>{display.name}</h2>
              <p className="item-subtitle">{display.subtitle}</p>
              <ul>{display.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
              <button className={owned ? "secondary-button" : "primary-button"} onClick={() => select(item)} disabled={owned && !equipable}>
                {equipped ? <><Check size={18} /> {ts.equipped}</> : owned && equipable ? ts.equip : owned ? <><Check size={18} /> {ts.owned}</> : ts.buyCoins(item.price.toLocaleString())}
              </button>
            </article>
          );
        })}
      </div>
      {message && <div className="toast">{message}</div>}
    </section>
  );
}
