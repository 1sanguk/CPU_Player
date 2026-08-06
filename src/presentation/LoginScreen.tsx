import { useCallback, useState, type FormEvent } from "react";
import { Cpu, Gamepad2, LockKeyhole, UserRound } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player } from "../domain/types";
import { TurnstileWidget } from "./TurnstileWidget";
import { useLang, LangToggle } from "../i18n/LangContext";

type Props = { gateway: PlayerGateway; isOnline: boolean; captchaSiteKey?: string; onLoggedIn: (player: Player, created: boolean) => void; onGuest: () => void };

export function LoginScreen({ gateway, isOnline, captchaSiteKey, onLoggedIn, onGuest }: Props) {
  const { t } = useLang();
  const tl = t.login;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [robotVerified, setRobotVerified] = useState(false);
  const [showRobotCheck, setShowRobotCheck] = useState(false);
  const [captchaAttempt, setCaptchaAttempt] = useState(0);
  const clearCaptcha = useCallback(() => setCaptchaToken(""), []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (isOnline && !captchaSiteKey) { setMessage(tl.msgCaptchaKey); return; }
    if (isOnline && !captchaToken) { setMessage(tl.msgCaptchaFirst); return; }
    setLoading(true);
    setMessage("");
    try {
      const result = await gateway.loginOrCreate({ username, password, captchaToken, robotVerified });
      if (result.status === "loggedIn") { onLoggedIn(result.player, result.created); return; }
      if (result.status === "captchaRequired") {
        setShowRobotCheck(true);
        setMessage(tl.msgCaptchaPrompt);
      } else {
        setMessage(result.status === "invalidPassword" ? tl.msgInvalidPassword : result.message);
      }
    } catch {
      setMessage(tl.msgLoginFailed);
    } finally {
      setLoading(false);
      if (isOnline) { setCaptchaToken(""); setCaptchaAttempt((current) => current + 1); }
    }
  };

  return (
    <section className="login-layout">
      <div className="login-hero">
        <div className="chip-visual" aria-hidden="true"><Cpu size={80} strokeWidth={1.3} /></div>
        <p className="eyebrow">SYSTEM CONTROL GAME</p>
        <h1>CPU <span>PLAYER</span></h1>
        <p className="hero-copy">{tl.taglineLine1}<br />{tl.taglineLine2}</p>
        <div className="hero-stats"><span>{tl.stat1}</span><span>{tl.stat2}</span><span>{tl.stat3}</span></div>
      </div>

      <form className="login-card panel" onSubmit={submit}>
        <p className="panel-code">PLAYER ACCESS</p>
        <h2>{tl.title}</h2>
        <p className="muted">{tl.hint}</p>
        <label>
          <span>{tl.userLabel}</span>
          <div className="input-wrap"><UserRound size={18} /><input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder={tl.userPlaceholder} /></div>
        </label>
        <label>
          <span>{tl.passLabel}</span>
          <div className="input-wrap"><LockKeyhole size={18} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder={tl.passPlaceholder} /></div>
        </label>
        {isOnline && captchaSiteKey && <TurnstileWidget key={captchaAttempt} siteKey={captchaSiteKey} onToken={setCaptchaToken} onExpired={clearCaptcha} />}
        {showRobotCheck && !isOnline && (
          <label className="robot-check">
            <input type="checkbox" checked={robotVerified} onChange={(event) => setRobotVerified(event.target.checked)} />
            <span className="robot-box">✓</span>
            <span><strong>{tl.robotLabel}</strong><small>{tl.robotSmall}</small></span>
          </label>
        )}
        {message && <p className="error-message">{message}</p>}
        <button className="primary-button" disabled={loading}>{loading ? tl.loginLoading : tl.loginBtn}</button>
        <div className="login-divider"><span>{tl.divider}</span></div>
        <button type="button" className="guest-button" onClick={onGuest}><Gamepad2 size={18} /> {tl.guestBtn}<small>{tl.guestSmall}</small></button>
        <p className="login-note">{tl.loginNote}</p>
        <LangToggle />
      </form>
    </section>
  );
}
