import { useEffect, useMemo, useState } from "react";
import type { Player } from "./domain/types";
import { createPlayerGateway } from "./infrastructure/createPlayerGateway";
import { LoginScreen } from "./presentation/LoginScreen";
import { MenuScreen } from "./presentation/MenuScreen";
import { GameScreen } from "./presentation/GameScreen";
import { RankingScreen } from "./presentation/RankingScreen";
import { ShopScreen } from "./presentation/ShopScreen";
import { SettingsScreen } from "./presentation/SettingsScreen";
import { GameGuide } from "./presentation/GameGuide";
import { AchievementsScreen } from "./presentation/AchievementsScreen";
import { setAudioScene } from "./infrastructure/audioEngine";

type Screen = "login" | "menu" | "game" | "ranking" | "achievements" | "shop" | "settings" | "exit";

export default function App() {
  const connection = useMemo(createPlayerGateway, []);
  const [screen, setScreen] = useState<Screen>("login");
  const [player, setPlayer] = useState<Player | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [firstLoginGuide, setFirstLoginGuide] = useState(false);
  const [shopInitialCategory, setShopInitialCategory] = useState<"cpu" | "avatar">("cpu");

  useEffect(() => {
    if (!player) return;
    setAudioScene(screen === "game" ? "game" : screen === "exit" ? "silent" : "lobby", player.settings);
  }, [player, screen]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.key !== "Escape") return;
      if (screen === "game") return;
      if (showGuide) { event.preventDefault(); setShowGuide(false); setFirstLoginGuide(false); return; }
      if (["shop", "ranking", "achievements", "settings", "exit"].includes(screen)) { event.preventDefault(); setScreen("menu"); }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [screen, showGuide]);

  const logout = async () => {
    await connection.gateway.logout();
    setPlayer(null);
    setScreen("login");
  };

  const shellClass = player ? `app-shell theme-${player.equippedTheme}` : "app-shell theme-neon-blue";
  return (
    <main className={shellClass}>
      <div className="circuit-grid" aria-hidden="true" />
      {!connection.isOnline && <div className="storage-badge">체험 저장 모드</div>}

      {screen === "login" && (
        <LoginScreen
          gateway={connection.gateway}
          isOnline={connection.isOnline}
          captchaSiteKey={connection.captchaSiteKey}
          onLoggedIn={(loggedInPlayer, created) => {
            setPlayer(loggedInPlayer);
            setScreen("menu");
            if (created) { setFirstLoginGuide(true); setShowGuide(true); }
          }}
        />
      )}
      {screen === "menu" && player && <MenuScreen player={player} onNavigate={(target) => { if (target === "shop") setShopInitialCategory("cpu"); setScreen(target); }} onAvatarClick={() => { setShopInitialCategory("avatar"); setScreen("shop"); }} onHelp={() => { setFirstLoginGuide(false); setShowGuide(true); }} />}
      {screen === "game" && player && (
        <GameScreen gateway={connection.gateway} player={player} onPlayerChange={setPlayer} onExit={() => setScreen("menu")} />
      )}
      {screen === "ranking" && player && <RankingScreen gateway={connection.gateway} player={player} onBack={() => setScreen("menu")} />}
      {screen === "achievements" && player && <AchievementsScreen gateway={connection.gateway} player={player} onPlayerChange={setPlayer} onBack={() => setScreen("menu")} />}
      {screen === "shop" && player && (
        <ShopScreen gateway={connection.gateway} player={player} onPlayerChange={setPlayer} onBack={() => setScreen("menu")} initialCategory={shopInitialCategory} />
      )}
      {screen === "settings" && player && (
        <SettingsScreen gateway={connection.gateway} player={player} onPlayerChange={setPlayer} onLogout={logout} onBack={() => setScreen("menu")} />
      )}
      {screen === "exit" && (
        <section className="center-screen panel exit-panel">
          <div className="brand-mark">CPU</div>
          <p className="eyebrow">LOGOUT SYSTEM?</p>
          <h1>정말 게임을 종료할까요?</h1>
          <p>종료하면 현재 계정에서 로그아웃하고 로그인 화면으로 돌아갑니다.</p>
          <div className="result-actions">
            <button className="secondary-button" onClick={() => setScreen("menu")}>취소</button>
            <button className="danger-button" onClick={() => void logout()}>종료하고 로그아웃</button>
          </div>
        </section>
      )}
      {showGuide && <GameGuide firstLogin={firstLoginGuide} onClose={() => { setShowGuide(false); setFirstLoginGuide(false); }} />}
    </main>
  );
}
