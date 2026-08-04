import { useEffect, useRef } from "react";
import { Cpu, Keyboard, Layers3, Thermometer, X } from "lucide-react";

type Props = { firstLogin?: boolean; onClose: () => void };

export function GameGuide({ firstLogin = false, onClose }: Props) {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { confirmButtonRef.current?.focus(); }, []);
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };
  return <div className="game-overlay guide-overlay" onKeyDownCapture={handleKeyDown}><section className="guide-card panel" role="dialog" aria-modal="true" aria-label="CPU Player 게임 도움말">
    <button className="guide-close icon-button" onClick={onClose} aria-label="도움말 닫기"><X /></button>
    <p className="eyebrow">{firstLogin ? "WELCOME, NEW PLAYER" : "HOW TO PLAY"}</p>
    <h1>CPU Player에 오신 것을 환영합니다</h1>
    <p className="guide-intro">밀려오는 작업을 빈 처리 칸에 배치하고 5분 동안 CPU 과부하를 막는 게임입니다.</p>
    <div className="guide-grid">
      <article><Cpu /><strong>작업 처리</strong><p>아래쪽 대기 작업을 고른 뒤 빈 CORE를 선택하세요. 대기 작업이 한도를 넘으면 게임이 끝납니다.</p></article>
      <article><Layers3 /><strong>보너스와 성장</strong><p>보너스 시간이 끝나기 전에 배치하면 추가 점수를 받습니다. 획득 코인이 쌓이면 레벨과 난이도가 올라갑니다.</p></article>
      <article><Thermometer /><strong>온도와 장애</strong><p>처리 칸을 많이 쓰면 온도가 오릅니다. 냉각과 스킬을 사용해 요청 폭주와 장애에 대응하세요.</p></article>
      <article><Keyboard /><strong>키보드 조작</strong><p>숫자로 작업을 고르고 Q·W·E·R로 처리 칸을 선택합니다. 한글 입력 상태에서도 같은 키 위치로 작동합니다.</p></article>
    </div>
    <div className="guide-tips"><span>방향키</span> 메뉴 이동 <span>ENTER</span> 선택 <span>ESC</span> 이전 화면</div>
    <button ref={confirmButtonRef} className="primary-button" onClick={onClose}>{firstLogin ? "게임 메뉴로 이동" : "확인"}</button>
  </section></div>;
}
