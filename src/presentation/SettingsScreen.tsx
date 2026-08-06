import { useState } from "react";
import { ArrowLeft, Keyboard, LogOut, MonitorCog, Music, RotateCcw, Volume2 } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player, PlayerSettings } from "../domain/types";
import type { KeyAction } from "../domain/types";
import { displayKey, keyActionLabels, normalizeKeyboardInput } from "../domain/keyBindings";
import { defaultKeyBindings } from "../infrastructure/playerDefaults";
import { useLang, LangToggle } from "../i18n/LangContext";

type Props = { gateway: PlayerGateway; player: Player; onPlayerChange: (player: Player) => void; onLogout: () => void; onBack: () => void };

export function SettingsScreen({ gateway, player, onPlayerChange, onLogout, onBack }: Props) {
  const { t } = useLang();
  const ts = t.settings;
  const [listeningAction, setListeningAction] = useState<KeyAction | null>(null);
  const [keyMessage, setKeyMessage] = useState("");

  const update = (patch: Partial<PlayerSettings>) => {
    const settings = { ...player.settings, ...patch };
    onPlayerChange({ ...player, settings });
    void gateway.updateSettings(player.id, settings);
  };

  const captureKey = (action: KeyAction, event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (listeningAction !== action) return;
    event.preventDefault();
    event.stopPropagation();
    const key = normalizeKeyboardInput(event.nativeEvent);
    if (["escape", "tab", "enter"].includes(key)) { setListeningAction(null); return; }
    const duplicate = (Object.entries(player.settings.keyBindings) as [KeyAction, string][]).find(([otherAction, otherKey]) => otherAction !== action && otherKey === key);
    if (duplicate) {
      const actionLabel = ts.keyActionLabels[duplicate[0]] ?? keyActionLabels[duplicate[0]];
      setKeyMessage(ts.keyInUse(displayKey(key), actionLabel));
      return;
    }
    update({ keyBindings: { ...player.settings.keyBindings, [action]: key } });
    const actionLabel = ts.keyActionLabels[action] ?? keyActionLabels[action];
    setKeyMessage(ts.keyChanged(actionLabel, displayKey(key)));
    setListeningAction(null);
  };

  const mappingEntries = Object.keys(keyActionLabels) as KeyAction[];

  return (
    <section className="sub-screen">
      <header className="sub-header">
        <button className="icon-button" onClick={onBack}><ArrowLeft /></button>
        <div><p className="eyebrow">SYSTEM OPTIONS</p><h1>CPU <span>{ts.title}</span></h1></div>
      </header>
      <div className="settings-columns">
        <div className="settings-card panel">
          <SettingRow icon={<Music />} title={ts.bgm} description={ts.bgmDesc}><Toggle checked={player.settings.bgmEnabled} onChange={(checked) => update({ bgmEnabled: checked })} /></SettingRow>
          <SettingRow icon={<Music />} title={ts.bgmVol} description={`${player.settings.bgmVolume}%`}><input aria-label={ts.bgmVol} className="volume-range" type="range" min="0" max="100" value={player.settings.bgmVolume} onChange={(e) => update({ bgmVolume: Number(e.target.value) })} /></SettingRow>
          <SettingRow icon={<Volume2 />} title={ts.sfx} description={ts.sfxDesc}><Toggle checked={player.settings.soundEnabled} onChange={(checked) => update({ soundEnabled: checked })} /></SettingRow>
          <SettingRow icon={<Volume2 />} title={ts.sfxVol} description={`${player.settings.soundVolume}%`}><input aria-label={ts.sfxVol} className="volume-range" type="range" min="0" max="100" value={player.settings.soundVolume} onChange={(e) => update({ soundVolume: Number(e.target.value) })} /></SettingRow>
          <SettingRow icon={<MonitorCog />} title={ts.screenShake} description={ts.screenShakeDesc}><Toggle checked={player.settings.screenShakeEnabled} onChange={(checked) => update({ screenShakeEnabled: checked })} /></SettingRow>
          <SettingRow icon={<Volume2 />} title={ts.masterVol} description={`${player.settings.volume}%`}><input aria-label={ts.masterVol} className="volume-range" type="range" min="0" max="100" value={player.settings.volume} onChange={(e) => update({ volume: Number(e.target.value) })} /></SettingRow>
        </div>
        <div className="keymap-card panel">
          <div className="keymap-heading">
            <span><Keyboard /><span><strong>{ts.keyBindings}</strong><small>{ts.keyHint}</small></span></span>
            <button onClick={() => update({ keyBindings: defaultKeyBindings })}><RotateCcw size={15} /> {ts.resetKey}</button>
          </div>
          <div className="keymap-grid">
            {mappingEntries.map((action) => {
              const label = ts.keyActionLabels[action] ?? keyActionLabels[action];
              return (
                <div className="keymap-row" key={action}>
                  <span>{label}</span>
                  <button
                    className={listeningAction === action ? "listening" : ""}
                    onClick={() => { setListeningAction(action); setKeyMessage(ts.keyListening); }}
                    onKeyDown={(event) => captureKey(action, event)}
                  >
                    {listeningAction === action ? ts.keyListeningState : displayKey(player.settings.keyBindings[action])}
                  </button>
                </div>
              );
            })}
          </div>
          {keyMessage && <p className="key-message">{keyMessage}</p>}
        </div>
      </div>
      <div className="settings-actions page-actions">
        <button className="danger-button" onClick={onLogout}><LogOut size={18} /> {ts.logout}</button>
        <button className="primary-button" onClick={onBack}>{ts.save}</button>
      </div>
      <LangToggle />
    </section>
  );
}

function SettingRow({ icon, title, description, children }: { icon: React.ReactNode; title: string; description: string; children: React.ReactNode }) {
  return <div className="setting-row"><span className="setting-icon">{icon}</span><span className="setting-copy"><strong>{title}</strong><small>{description}</small></span>{children}</div>;
}
function Toggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return <button className={`toggle ${checked ? "on" : ""}`} role="switch" aria-checked={checked} onClick={() => onChange(!checked)}><i /></button>;
}
