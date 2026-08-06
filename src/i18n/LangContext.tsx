import { createContext, useContext, useState, type ReactNode } from "react";
import { translations, type Lang, type Translations } from "./translations";

type LangContextValue = { lang: Lang; setLang: (lang: Lang) => void; t: Translations };

const LangContext = createContext<LangContextValue>({
  lang: "ko",
  setLang: () => {},
  t: translations.ko,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem("cpu-player-lang") as Lang) || "ko");

  const setLang = (next: Lang) => {
    setLangState(next);
    localStorage.setItem("cpu-player-lang", next);
  };

  return <LangContext.Provider value={{ lang, setLang, t: translations[lang] }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

export function LangToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-toggle">
      <button type="button" className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>ENG</button>
      <span>|</span>
      <button type="button" className={lang === "ko" ? "active" : ""} onClick={() => setLang("ko")}>한국어</button>
    </div>
  );
}
