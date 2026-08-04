import { useEffect, useRef, useState } from "react";
import { Award, CircleHelp, Crown, Gamepad2, LogOut, Settings, ShoppingBag, Trophy } from "lucide-react";
import type { Player } from "../domain/types";
import { getNextLevelCoins, getPlayerLevel } from "../domain/progression";
import { AvatarArt } from "./AvatarArt";

type MenuTarget = "game" | "shop" | "ranking" | "achievements" | "settings" | "exit";
type Props = { player: Player; isGuest: boolean; keyboardDisabled?: boolean; demoMode: boolean; onDemoModeChange: (enabled: boolean) => void; onStartGame: () => void; onNavigate: (target: MenuTarget) => void; onAvatarClick: () => void; onHelp: () => void };

const menuItems = [
  { id: "game", number: "01", title: "게임 시작", description: "5분 동안 CPU를 지켜내세요", icon: Gamepad2, primary: true },
  { id: "shop", number: "02", title: "상점", description: "새로운 시스템 테마", icon: ShoppingBag },
  { id: "ranking", number: "03", title: "랭킹", description: "최고의 CPU 플레이어", icon: Trophy },
  { id: "achievements", number: "04", title: "업적", description: "150개의 시스템 기록", icon: Award },
  { id: "settings", number: "05", title: "설정", description: "소리와 화면 효과", icon: Settings },
  { id: "exit", number: "06", title: "종료", description: "게임에서 나가기", icon: LogOut },
] as const;

export function MenuScreen({ player, isGuest, keyboardDisabled = false, demoMode, onDemoModeChange, onStartGame, onNavigate, onAvatarClick, onHelp }: Props) {
  const level = getPlayerLevel(player.lifetimeCoins);
  const nextLevelCoins = getNextLevelCoins(level);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const newAchievementCount = player.achievementIds.filter((id) => !player.seenAchievementIds.includes(id)).length;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (keyboardDisabled) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        setSelectedIndex((current) => (current + (event.key === "ArrowDown" ? 1 : -1) + menuItems.length) % menuItems.length);
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (menuItems[selectedIndex].id === "game") onStartGame(); else onNavigate(menuItems[selectedIndex].id);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardDisabled, onNavigate, onStartGame, selectedIndex]);
  useEffect(() => buttonRefs.current[selectedIndex]?.focus(), [selectedIndex]);
  return (
    <section className="menu-layout">
      <header className="menu-header">
        <div><p className="eyebrow">CPU PLAYER</p><h1>CONTROL <span>CENTER</span></h1></div>
        <div className="player-summary panel"><button className="avatar avatar-button" onClick={onAvatarClick} aria-label="아바타 변경" title="아바타 변경"><AvatarArt avatarId={player.equippedAvatar} label={`${player.username} 아바타`} size={42} /></button><div><small>{isGuest ? `Lv.${level} 세션 게스트` : `Lv.${level} 플레이어`}</small><strong>{player.username}</strong></div><div className="summary-divider" /><div><small>최고 점수</small><strong>{player.highScore.toLocaleString()}</strong></div><div><small>보유 코인</small><strong className="coin">● {player.coins.toLocaleString()}</strong><small>{isGuest ? "브라우저 종료 시 초기화" : nextLevelCoins ? `다음 레벨까지 ${(nextLevelCoins - player.lifetimeCoins).toLocaleString()}` : "최고 레벨"}</small></div></div>
      </header>

      <div className="menu-content">
        <nav className="menu-list" aria-label="메인 메뉴">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const hasNewAchievements = item.id === "achievements" && newAchievementCount > 0;
            const menuButton = <button ref={(element) => { buttonRefs.current[index] = element; }} className={`menu-item ${item.id === "game" ? "primary" : ""} ${selectedIndex === index ? "keyboard-selected" : ""} ${hasNewAchievements ? "has-new" : ""}`} onFocus={() => setSelectedIndex(index)} onClick={() => item.id === "game" ? onStartGame() : onNavigate(item.id)}><span className="menu-number">{item.number}</span><span className="menu-icon"><Icon /></span><span className="menu-text"><strong>{item.title} {hasNewAchievements && <b className="menu-new-badge">NEW {newAchievementCount}</b>}</strong><small>{item.id === "game" && demoMode ? "2분 핵심 체험 · 기록 미반영" : item.description}</small></span><span className="menu-arrow">→</span></button>;
            return item.id === "game" ? <div className="game-launch-row" key={item.id}>{menuButton}<button className={`demo-toggle ${demoMode ? "on" : ""}`} role="switch" aria-checked={demoMode} onClick={() => onDemoModeChange(!demoMode)}><span><strong>2분 데모</strong><small>점수·코인·레벨·업적 미반영</small></span><i /></button></div> : <div key={item.id}>{menuButton}</div>;
          })}
        </nav>

        <aside className="mission-card panel">
          <div className="mission-chip"><Crown size={22} /> 오늘의 시스템</div>
          <div className="cpu-orbit"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="cpu-core">CPU<small>ONLINE</small></div></div>
          <h2>과부하를 막아라</h2>
          <p>작업을 처리 칸에 배치하고<br />대기 작업이 20개를 넘지 않게 하세요.</p>
          <div className="mission-goal"><span>생존 목표</span><strong>05:00</strong></div>
        </aside>
      </div>
      <footer className="system-footer"><span><i className="status-dot" /> SYSTEM ONLINE</span><strong className="studio-credit">SOP Studio Presents</strong><button className="footer-help" onClick={onHelp}><CircleHelp size={14} /> 게임 도움말</button><span>↑↓ 선택 · ENTER 확인 · BUILD 0.1.0</span></footer>
    </section>
  );
}
