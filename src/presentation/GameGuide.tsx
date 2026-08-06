import { useEffect, useRef } from "react";
import { Cpu, Keyboard, Layers3, Thermometer, X } from "lucide-react";
import { useLang } from "../i18n/LangContext";

type Props = { firstLogin?: boolean; onClose: () => void };

const sectionIcons = [Cpu, Layers3, Thermometer, Keyboard];

export function GameGuide({ firstLogin = false, onClose }: Props) {
  const { t } = useLang();
  const tg = t.guide;
  const confirmButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { confirmButtonRef.current?.focus(); }, []);
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    onClose();
  };
  return (
    <div className="game-overlay guide-overlay" onKeyDownCapture={handleKeyDown}>
      <section className="guide-card panel" role="dialog" aria-modal="true" aria-label={tg.ariaLabel}>
        <button className="guide-close icon-button" onClick={onClose} aria-label={tg.closeAria}><X /></button>
        <p className="eyebrow">{firstLogin ? tg.eyebrowFirst : tg.eyebrow}</p>
        <h1>{tg.title}</h1>
        <p className="guide-intro">{tg.intro}</p>
        <div className="guide-grid">
          {tg.sections.map((section, i) => {
            const Icon = sectionIcons[i];
            return <article key={i}><Icon /><strong>{section.title}</strong><p>{section.body}</p></article>;
          })}
        </div>
        <div className="guide-tips">
          <span>{tg.arrows}</span> {tg.arrowsLabel} <span>ENTER</span> {tg.enterLabel} <span>ESC</span> {tg.escLabel}
        </div>
        <button ref={confirmButtonRef} className="primary-button" onClick={onClose}>
          {firstLogin ? tg.btnFirst : tg.btn}
        </button>
      </section>
    </div>
  );
}
