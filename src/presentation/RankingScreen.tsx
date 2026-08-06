import { useEffect, useState } from "react";
import { ArrowLeft, Crown, Medal } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player, RankingEntry } from "../domain/types";
import { AvatarArt } from "./AvatarArt";
import { useLang } from "../i18n/LangContext";

type Props = { gateway: PlayerGateway; player: Player; onBack: () => void };

export function RankingScreen({ gateway, player, onBack }: Props) {
  const { t } = useLang();
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  useEffect(() => { void gateway.getRanking().then(setRanking); }, [gateway]);

  return (
    <section className="sub-screen">
      <header className="sub-header">
        <button className="icon-button" onClick={onBack}><ArrowLeft /></button>
        <div><p className="eyebrow">GLOBAL RECORDS</p><h1>TOP 10 <span>{t.ranking.title}</span></h1></div>
      </header>
      <div className="ranking-layout">
        <div className="ranking-hero panel">
          <AvatarArt avatarId={player.equippedAvatar} label={`${player.username} 아바타`} size={82} />
          <Crown size={32} />
          <p>{t.ranking.myScore}</p>
          <strong>{player.highScore.toLocaleString()}</strong>
          <span>{player.username}</span>
        </div>
        <div className="ranking-list panel">
          {ranking.length === 0 && <div className="empty-state">{t.ranking.empty}</div>}
          {ranking.map((entry, index) => (
            <div className={`ranking-row ${entry.id === player.id ? "mine" : ""}`} key={entry.id}>
              <span className="rank-number">{index < 3 ? <Medal /> : index + 1}</span>
              <span className="rank-name">
                <AvatarArt avatarId={entry.equippedAvatar} label={`${entry.username} 아바타`} size={34} />
                {entry.username}{entry.id === player.id && <small>{t.ranking.me}</small>}
              </span>
              <strong>{entry.highScore.toLocaleString()}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
