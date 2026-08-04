import { useCallback, useState, type FormEvent } from "react";
import { Cpu, Gamepad2, LockKeyhole, UserRound } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player } from "../domain/types";
import { TurnstileWidget } from "./TurnstileWidget";

type Props = { gateway: PlayerGateway; isOnline: boolean; captchaSiteKey?: string; onLoggedIn: (player: Player, created: boolean) => void; onGuest: () => void };

export function LoginScreen({ gateway, isOnline, captchaSiteKey, onLoggedIn, onGuest }: Props) {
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
    if (isOnline && !captchaSiteKey) { setMessage("로봇 확인 Site key가 설정되지 않았습니다."); return; }
    if (isOnline && !captchaToken) { setMessage("로봇 확인을 먼저 완료해 주세요."); return; }
    setLoading(true);
    setMessage("");
    try {
      const result = await gateway.loginOrCreate({ username, password, captchaToken, robotVerified });
      if (result.status === "loggedIn") {
        onLoggedIn(result.player, result.created);
        return;
      }
      if (result.status === "captchaRequired") {
        setShowRobotCheck(true);
        setMessage("로봇 확인을 완료해 주세요.");
      } else {
        setMessage(result.status === "invalidPassword" ? "비밀번호가 맞지 않습니다." : result.message);
      }
    } catch {
      setMessage("로그인 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.");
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
        <p className="hero-copy">밀려오는 작업을 배치하고<br />CPU가 멈추기 전에 5분을 버티세요.</p>
        <div className="hero-stats"><span>5분 생존</span><span>작업 20개 제한</span><span>TOP 10</span></div>
      </div>

      <form className="login-card panel" onSubmit={submit}>
        <p className="panel-code">PLAYER ACCESS</p>
        <h2>게임 접속</h2>
        <p className="muted">처음 사용하는 아이디는 자동으로 만들어집니다.</p>
        <label><span>아이디</span><div className="input-wrap"><UserRound size={18} /><input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="3~16자 아이디" /></div></label>
        <label><span>비밀번호</span><div className="input-wrap"><LockKeyhole size={18} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" placeholder="6자 이상 비밀번호" /></div></label>
        {isOnline && captchaSiteKey && <TurnstileWidget key={captchaAttempt} siteKey={captchaSiteKey} onToken={setCaptchaToken} onExpired={clearCaptcha} />}
        {showRobotCheck && !isOnline && <label className="robot-check"><input type="checkbox" checked={robotVerified} onChange={(event) => setRobotVerified(event.target.checked)} /><span className="robot-box">✓</span><span><strong>로봇이 아닙니다</strong><small>HTML 체험 모드 확인</small></span></label>}
        {message && <p className="error-message">{message}</p>}
        <button className="primary-button" disabled={loading}>{loading ? "접속 중..." : "CPU 접속하기"}</button>
        <div className="login-divider"><span>또는</span></div>
        <button type="button" className="guest-button" onClick={onGuest}><Gamepad2 size={18} /> 게스트로 바로 체험하기<small>가입과 로봇 확인 없이 즉시 시작</small></button>
        <p className="login-note">아이디와 비밀번호 찾기 기능은 제공되지 않습니다.</p>
      </form>
    </section>
  );
}
