import { useState } from "react";
import { ArrowLeft, Keyboard, LogOut, MonitorCog, Music, RotateCcw, Volume2 } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player, PlayerSettings } from "../domain/types";
import type { KeyAction } from "../domain/types";
import { displayKey, keyActionLabels, normalizeKeyboardInput } from "../domain/keyBindings";
import { defaultKeyBindings } from "../infrastructure/playerDefaults";

type Props = { gateway: PlayerGateway; player: Player; onPlayerChange: (player: Player) => void; onLogout: () => void; onBack: () => void };

export function SettingsScreen({ gateway, player, onPlayerChange, onLogout, onBack }: Props) {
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
    if (duplicate) { setKeyMessage(`${displayKey(key)} 키는 ${keyActionLabels[duplicate[0]]}에서 사용 중입니다.`); return; }
    update({ keyBindings: { ...player.settings.keyBindings, [action]: key } });
    setKeyMessage(`${keyActionLabels[action]} 키를 ${displayKey(key)}로 바꿨습니다.`);
    setListeningAction(null);
  };
  const mappingEntries = Object.keys(keyActionLabels) as KeyAction[];
  return <section className="sub-screen"><header className="sub-header"><button className="icon-button" onClick={onBack}><ArrowLeft /></button><div><p className="eyebrow">SYSTEM OPTIONS</p><h1>게임 <span>설정</span></h1></div></header><div className="settings-columns"><div className="settings-card panel"><SettingRow icon={<Music />} title="배경 음악" description="로비와 플레이 음악을 재생합니다."><Toggle checked={player.settings.bgmEnabled} onChange={(checked) => update({ bgmEnabled: checked })} /></SettingRow><SettingRow icon={<Music />} title="BGM 음량" description={`${player.settings.bgmVolume}%`}><input aria-label="BGM 음량" className="volume-range" type="range" min="0" max="100" value={player.settings.bgmVolume} onChange={(e) => update({ bgmVolume: Number(e.target.value) })} /></SettingRow><SettingRow icon={<Volume2 />} title="효과음" description="배치, 완료, 경고음을 재생합니다."><Toggle checked={player.settings.soundEnabled} onChange={(checked) => update({ soundEnabled: checked })} /></SettingRow><SettingRow icon={<Volume2 />} title="효과음 음량" description={`${player.settings.soundVolume}%`}><input aria-label="효과음 음량" className="volume-range" type="range" min="0" max="100" value={player.settings.soundVolume} onChange={(e) => update({ soundVolume: Number(e.target.value) })} /></SettingRow><SettingRow icon={<MonitorCog />} title="화면 흔들림" description="위험 상황에서 화면 효과를 사용합니다."><Toggle checked={player.settings.screenShakeEnabled} onChange={(checked) => update({ screenShakeEnabled: checked })} /></SettingRow><SettingRow icon={<Volume2 />} title="전체 음량" description={`${player.settings.volume}%`}><input aria-label="전체 음량" className="volume-range" type="range" min="0" max="100" value={player.settings.volume} onChange={(e) => update({ volume: Number(e.target.value) })} /></SettingRow></div><div className="keymap-card panel"><div className="keymap-heading"><span><Keyboard /><span><strong>키 설정</strong><small>바꿀 항목을 누른 뒤 새 키를 입력하세요.</small></span></span><button onClick={() => update({ keyBindings: defaultKeyBindings })}><RotateCcw size={15} /> 기본값</button></div><div className="keymap-grid">{mappingEntries.map((action) => <div className="keymap-row" key={action}><span>{keyActionLabels[action]}</span><button className={listeningAction === action ? "listening" : ""} onClick={() => { setListeningAction(action); setKeyMessage("새 키를 누르세요."); }} onKeyDown={(event) => captureKey(action, event)}>{listeningAction === action ? "입력 대기" : displayKey(player.settings.keyBindings[action])}</button></div>)}</div>{keyMessage && <p className="key-message">{keyMessage}</p>}</div></div><div className="settings-actions page-actions"><button className="danger-button" onClick={onLogout}><LogOut size={18} /> 로그아웃</button><button className="primary-button" onClick={onBack}>설정 저장</button></div></section>;
}

function SettingRow({ icon, title, description, children }: { icon: React.ReactNode; title: string; description: string; children: React.ReactNode }) { return <div className="setting-row"><span className="setting-icon">{icon}</span><span className="setting-copy"><strong>{title}</strong><small>{description}</small></span>{children}</div>; }
function Toggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) { return <button className={`toggle ${checked ? "on" : ""}`} role="switch" aria-checked={checked} onClick={() => onChange(!checked)}><i /></button>; }
