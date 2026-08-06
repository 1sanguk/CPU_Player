import { useEffect, useMemo, useState } from "react";
import { useLang } from "./i18n/LangContext";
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
import { GuestPlayerGateway } from "./infrastructure/guestPlayerGateway";

type Screen = "login" | "menu" | "game" | "ranking" | "achievements" | "shop" | "settings" | "exit";

export default function App() {
  const { t } = useLang();
  const connection = useMemo(createPlayerGateway, []);
  const guestGateway = useMemo(() => new GuestPlayerGateway(), []);
  const [screen, setScreen] = useState<Screen>("login");
  const [player, setPlayer] = useState<Player | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [firstLoginGuide, setFirstLoginGuide] = useState(false);
  const [shopInitialCategory, setShopInitialCategory] = useState<"cpu" | "avatar">("cpu");
  const [isGuest, setIsGuest] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const activeGateway = isGuest ? guestGateway : connection.gateway;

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
    await activeGateway.logout();
    setPlayer(null);
    setIsGuest(false);
    setDemoMode(false);
    setScreen("login");
  };

  const shellClass = player ? `app-shell theme-${player.equippedTheme}` : "app-shell theme-neon-blue";
  return (
    <main className={shellClass}>
      <div className="circuit-grid" aria-hidden="true" />
      {isGuest ? <div className="storage-badge">{t.storageBadge.guest}</div> : !connection.isOnline && <div className="storage-badge">{t.storageBadge.local}</div>}

      {screen === "login" && (
        <LoginScreen
          gateway={connection.gateway}
          isOnline={connection.isOnline}
          captchaSiteKey={connection.captchaSiteKey}
          onGuest={() => { setIsGuest(true); setPlayer(guestGateway.getPlayer()); setScreen("menu"); setFirstLoginGuide(true); setShowGuide(true); }}
          onLoggedIn={(loggedInPlayer, created) => {
            setIsGuest(false);
            setPlayer(loggedInPlayer);
            setScreen("menu");
            if (created) { setFirstLoginGuide(true); setShowGuide(true); }
          }}
        />
      )}
      {screen === "menu" && player && <MenuScreen player={player} isGuest={isGuest} keyboardDisabled={showGuide} demoMode={demoMode} onDemoModeChange={setDemoMode} onStartGame={() => setScreen("game")} onNavigate={(target) => { if (target === "shop") setShopInitialCategory("cpu"); setScreen(target); }} onAvatarClick={() => { setShopInitialCategory("avatar"); setScreen("shop"); }} onHelp={() => { setFirstLoginGuide(false); setShowGuide(true); }} />}
      {screen === "game" && player && (
        <GameScreen gateway={activeGateway} player={player} onPlayerChange={setPlayer} onExit={() => setScreen("menu")} demoMode={demoMode} persistResults={!demoMode} />
      )}
      {screen === "ranking" && player && <RankingScreen gateway={activeGateway} player={player} onBack={() => setScreen("menu")} />}
      {screen === "achievements" && player && <AchievementsScreen gateway={activeGateway} player={player} onPlayerChange={setPlayer} onBack={() => setScreen("menu")} />}
      {screen === "shop" && player && (
        <ShopScreen gateway={activeGateway} player={player} onPlayerChange={setPlayer} onBack={() => setScreen("menu")} initialCategory={shopInitialCategory} />
      )}
      {screen === "settings" && player && (
        <SettingsScreen gateway={activeGateway} player={player} onPlayerChange={setPlayer} onLogout={logout} onBack={() => setScreen("menu")} />
      )}
      {screen === "exit" && (
        <section className="center-screen panel exit-panel">
          <div className="brand-mark">CPU</div>
          <p className="eyebrow">LOGOUT SYSTEM?</p>
          <h1>{t.exit.title}</h1>
          <p>{t.exit.body}</p>
          <div className="result-actions">
            <button className="secondary-button" onClick={() => setScreen("menu")}>{t.exit.cancel}</button>
            <button className="danger-button" onClick={() => void logout()}>{t.exit.confirm}</button>
          </div>
        </section>
      )}
      {showGuide && <GameGuide firstLogin={firstLoginGuide} onClose={() => { setShowGuide(false); setFirstLoginGuide(false); }} />}
    </main>
  );
}
