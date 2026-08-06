import { useEffect, useRef } from "react";
import { Award, CircleHelp, Crown, Gamepad2, LogOut, Settings, ShoppingBag, Trophy } from "lucide-react";
import type { Player } from "../domain/types";
import { getNextLevelCoins, getPlayerLevel } from "../domain/progression";
import { AvatarArt } from "./AvatarArt";
import { useLang } from "../i18n/LangContext";
import { useState } from "react";

type MenuTarget = "game" | "shop" | "ranking" | "achievements" | "settings" | "exit";
type Props = { player: Player; isGuest: boolean; keyboardDisabled?: boolean; demoMode: boolean; onDemoModeChange: (enabled: boolean) => void; onStartGame: () => void; onNavigate: (target: MenuTarget) => void; onAvatarClick: () => void; onHelp: () => void };

const menuIcons = [Gamepad2, ShoppingBag, Trophy, Award, Settings, LogOut] as const;
const menuNumbers = ["01", "02", "03", "04", "05", "06"] as const;
const menuIds = ["game", "shop", "ranking", "achievements", "settings", "exit"] as const;

export function MenuScreen({ player, isGuest, keyboardDisabled = false, demoMode, onDemoModeChange, onStartGame, onNavigate, onAvatarClick, onHelp }: Props) {
  const { t } = useLang();
  const level = getPlayerLevel(player.lifetimeCoins);
  const nextLevelCoins = getNextLevelCoins(level);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const newAchievementCount = player.achievementIds.filter((id) => !player.seenAchievementIds.includes(id)).length;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const menuItems = t.menu.items.map((item, i) => ({ ...item, id: menuIds[i], number: menuNumbers[i], icon: menuIcons[i], primary: i === 0 }));

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (keyboardDisabled) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((current) => (current + (event.key === "ArrowDown" ? 1 : -1) + menuItems.length) % menuItems.length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (menuItems[selectedIndex].id === "game") onStartGame(); else onNavigate(menuItems[selectedIndex].id as MenuTarget);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardDisabled, menuItems, onNavigate, onStartGame, selectedIndex]);

  useEffect(() => buttonRefs.current[selectedIndex]?.focus(), [selectedIndex]);

  return (
    <section className="menu-layout">
      <header className="menu-header">
        <div><p className="eyebrow">CPU PLAYER</p><h1>CONTROL <span>CENTER</span></h1></div>
        <div className="player-summary panel">
          <button className="avatar avatar-button" onClick={onAvatarClick} aria-label={t.menu.avatarAria} title={t.menu.avatarAria}>
            <AvatarArt avatarId={player.equippedAvatar} label={`${player.username} 아바타`} size={42} />
          </button>
          <div>
            <small>{isGuest ? t.menu.guestLevel(level) : t.menu.playerLevel(level)}</small>
            <strong>{player.username}</strong>
          </div>
          <div className="summary-divider" />
          <div><small>{t.menu.highScore}</small><strong>{player.highScore.toLocaleString()}</strong></div>
          <div>
            <small>{t.menu.coins}</small>
            <strong className="coin">● {player.coins.toLocaleString()}</strong>
            <small>{isGuest ? t.menu.guestReset : nextLevelCoins ? t.menu.nextLevel(nextLevelCoins - player.lifetimeCoins) : t.menu.maxLevel}</small>
          </div>
        </div>
      </header>

      <div className="menu-content">
        <nav className="menu-list" aria-label={t.menu.menuNavAria}>
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const hasNewAchievements = item.id === "achievements" && newAchievementCount > 0;
            const menuButton = (
              <button
                ref={(element) => { buttonRefs.current[index] = element; }}
                className={`menu-item ${item.id === "game" ? "primary" : ""} ${selectedIndex === index ? "keyboard-selected" : ""} ${hasNewAchievements ? "has-new" : ""}`}
                onFocus={() => setSelectedIndex(index)}
                onClick={() => item.id === "game" ? onStartGame() : onNavigate(item.id as MenuTarget)}
              >
                <span className="menu-number">{item.number}</span>
                <span className="menu-icon"><Icon /></span>
                <span className="menu-text">
                  <strong>{item.title} {hasNewAchievements && <b className="menu-new-badge">{t.menu.newBadge} {newAchievementCount}</b>}</strong>
                  <small>{item.id === "game" && demoMode ? t.menu.demoDescription : item.description}</small>
                </span>
                <span className="menu-arrow">→</span>
              </button>
            );
            return item.id === "game" ? (
              <div className="game-launch-row" key={item.id}>
                {menuButton}
                <button className={`demo-toggle ${demoMode ? "on" : ""}`} role="switch" aria-checked={demoMode} onClick={() => onDemoModeChange(!demoMode)}>
                  <span><strong>{t.menu.demoLabel}</strong><small>{t.menu.demoNoRecord}</small></span>
                  <i />
                </button>
              </div>
            ) : <div key={item.id}>{menuButton}</div>;
          })}
        </nav>

        <aside className="mission-card panel">
          <div className="mission-chip"><Crown size={22} /> {t.menu.missionTitle}</div>
          <div className="cpu-orbit"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="cpu-core">CPU<small>ONLINE</small></div></div>
          <h2>{t.menu.missionHeading}</h2>
          <p>{t.menu.missionBody.split("\n").map((line, i) => <span key={i}>{line}{i === 0 && <br />}</span>)}</p>
          <div className="mission-goal"><span>{t.menu.survivalGoal}</span><strong>05:00</strong></div>
        </aside>
      </div>

      <footer className="system-footer">
        <span><i className="status-dot" /> SYSTEM ONLINE</span>
        <strong className="studio-credit">SOP Studio Presents</strong>
        <button className="footer-help" onClick={onHelp}><CircleHelp size={14} /> {t.menu.helpBtn}</button>
        <span>{t.menu.footerKeys} · BUILD 0.1.0</span>
      </footer>
    </section>
  );
}
