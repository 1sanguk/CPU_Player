import { useState } from "react";
import { ArrowLeft, Check, Coins } from "lucide-react";
import type { PlayerGateway } from "../application/playerGateway";
import type { Player } from "../domain/types";
import { avatars } from "../domain/avatarCatalog";
import { AvatarArt } from "./AvatarArt";

type Props = { gateway: PlayerGateway; player: Player; onPlayerChange: (player: Player) => void; onBack: () => void; initialCategory?: Category };
type Category = "cpu" | "process" | "thread" | "skill" | "avatar";
type ShopItem = { id: string; category: Category; name: string; subtitle: string; price: number; symbol: string; bullets: string[]; themeColors?: [string, string]; avatarId?: string };

const categories: { id: Category; label: string; description: string }[] = [
  { id: "cpu", label: "CPU", description: "제어실의 색상과 코어 외형" },
  { id: "process", label: "프로세스", description: "작업 카드와 완료 연출" },
  { id: "thread", label: "스레드", description: "처리 칸의 표시와 효과" },
  { id: "skill", label: "스킬", description: "위기 때 사용하는 특별 기능" },
  { id: "avatar", label: "아바타", description: "프로필에 표시할 120가지 이미지" },
];

const avatarItems: ShopItem[] = avatars.map((avatar) => ({
  id: avatar.id,
  category: "avatar",
  name: avatar.name,
  subtitle: "프로필 아바타",
  price: avatar.price,
  symbol: avatar.symbol,
  avatarId: avatar.id,
  bullets: [`고유 모델 ${avatar.id.slice(-3)}`, "메뉴와 랭킹에 표시", "구매 후 자유롭게 재장착"],
}));

const items: ShopItem[] = [
  { id: "neon-blue", category: "cpu", name: "네온 블루 CPU", subtitle: "기본 제어 코어", price: 0, symbol: "CPU", themeColors: ["#25d9ff", "#07506b"], bullets: ["차가운 청록색 시스템 조명", "기본 작업·처리 칸 외형", "구매 즉시 전체 화면에 적용"] },
  { id: "ember", category: "cpu", name: "앰버 코어 CPU", subtitle: "고온 대응형 연산 코어", price: 12000, symbol: "CPU", themeColors: ["#ff9d3d", "#7b3217"], bullets: ["작업 처리 속도 8% 증가", "냉각 효과 15% 증가", "주황빛 제어실 테마 적용"] },
  { id: "violet", category: "cpu", name: "바이올렛 CPU", subtitle: "고성능 심야 연산 코어", price: 28000, symbol: "CPU", themeColors: ["#bd7aff", "#42247a"], bullets: ["작업 처리 속도 15% 증가", "획득 점수 8% 증가", "보라색 펄스 테마 적용"] },
  { id: "frost", category: "cpu", name: "프로스트 CPU", subtitle: "극저온 안정화 코어", price: 48000, symbol: "ICE", themeColors: ["#7de8ff", "#164a76"], bullets: ["냉각 효과 40% 증가", "작업 처리 속도 10% 증가", "빙결 제어실 테마 적용"] },
  { id: "solar", category: "cpu", name: "솔라 플레어 CPU", subtitle: "고출력 점수 특화 코어", price: 75000, symbol: "SUN", themeColors: ["#ffd34f", "#9a321a"], bullets: ["작업 처리 속도 20% 증가", "획득 점수 15% 증가", "냉각 효과 10% 감소"] },
  { id: "singularity", category: "cpu", name: "싱귤래리티 CPU", subtitle: "최종 단계 연산 코어", price: 120000, symbol: "∞", themeColors: ["#f0f0ff", "#321c66"], bullets: ["작업 처리 속도 30% 증가", "획득 점수 20% 증가", "냉각 효과 25% 증가"] },
  { id: "process-glass", category: "process", name: "글래스 프로세스", subtitle: "안정적인 작업 분석", price: 8000, symbol: "▧", bullets: ["모든 작업 보너스 시간 12% 증가", "작업 카드 가독성 향상", "다른 프로세스 효과와 누적"] },
  { id: "process-pulse", category: "process", name: "펄스 프로세스", subtitle: "보상 최적화 처리", price: 18000, symbol: "✦", bullets: ["모든 작업 점수 12% 증가", "완료 시 빛 파동 효과", "레벨 점수 보너스와 함께 적용"] },
  { id: "process-retro", category: "process", name: "레트로 프로세스", subtitle: "긴 작업 추적 장치", price: 32000, symbol: ">_", bullets: ["모든 작업 보너스 시간 8% 추가", "글래스 효과와 중복 적용", "터미널 작업 카드 외형"] },
  { id: "process-cache", category: "process", name: "캐시 프로세스", subtitle: "반복 작업 최적화", price: 52000, symbol: "C", bullets: ["전체 처리 속도 7% 증가", "획득 점수 5% 증가", "고레벨 장비 효과와 누적"] },
  { id: "process-oracle", category: "process", name: "오라클 프로세스", subtitle: "작업 도착 예측 장치", price: 82000, symbol: "◬", bullets: ["모든 작업 보너스 시간 15% 증가", "획득 점수 8% 증가", "최종 스테이지 대응용"] },
  { id: "thread-ring", category: "thread", name: "링 스레드", subtitle: "빠른 처리 연결", price: 10000, symbol: "◎", bullets: ["전체 처리 속도 6% 증가", "원형 진행률 효과 강화", "CPU 처리 속도와 곱연산 적용"] },
  { id: "thread-grid", category: "thread", name: "그리드 스레드", subtitle: "냉각 연결망", price: 24000, symbol: "⌗", bullets: ["냉각 효과 20% 증가", "처리 칸 회로망 표시", "과열 구간 생존력 향상"] },
  { id: "thread-quantum", category: "thread", name: "퀀텀 스레드", subtitle: "상급 처리 연결", price: 45000, symbol: "◉", bullets: ["전체 처리 속도 12% 증가", "다른 속도 장비와 누적", "고급 입자 처리 효과"] },
  { id: "thread-nano", category: "thread", name: "나노 스레드", subtitle: "초미세 작업 연결망", price: 70000, symbol: "N", bullets: ["전체 처리 속도 10% 증가", "보너스 시간 6% 증가", "고밀도 회로 효과"] },
  { id: "thread-cryo", category: "thread", name: "크라이오 스레드", subtitle: "최상급 냉각 연결망", price: 100000, symbol: "❄", bullets: ["냉각 효과 30% 증가", "전체 처리 속도 8% 증가", "장기 생존에 특화"] },
  { id: "skill-overclock", category: "skill", name: "순간 가속", subtitle: "처리 중인 작업 가속", price: 15000, symbol: "⚡", bullets: ["모든 처리 작업을 1.8초 진행", "사용 시 CPU 온도 7°C 상승", "재사용 대기시간 15초"] },
  { id: "skill-cleanup", category: "skill", name: "긴급 정리", subtitle: "오래된 작업 제거", price: 30000, symbol: "⌫", bullets: ["가장 오래된 대기 작업 하나 제거", "사용할 때 점수 80점 감소", "재사용 대기시간 24초"] },
  { id: "skill-shield", category: "skill", name: "입력 보호막", subtitle: "다음 작업 도착 지연", price: 50000, symbol: "◈", bullets: ["다음 작업 도착을 5초 지연", "요청 폭주 중에도 사용 가능", "재사용 대기시간 20초"] },
  { id: "skill-purge", category: "skill", name: "대기열 정화", subtitle: "밀린 작업 대량 정리", price: 75000, symbol: "⌧", bullets: ["오래된 대기 작업 3개 제거", "사용할 때 점수 200점 감소", "재사용 대기시간 35초"] },
  { id: "skill-freeze", category: "skill", name: "입력 동결", subtitle: "작업 도착 완전 지연", price: 95000, symbol: "❄", bullets: ["다음 작업 도착을 10초 지연", "요청 폭주 대응 가능", "재사용 대기시간 35초"] },
  { id: "skill-repair", category: "skill", name: "긴급 복구", subtitle: "현재 장애 즉시 해제", price: 130000, symbol: "✚", bullets: ["현재 발생한 장애 즉시 종료", "모든 종류의 장애에 사용 가능", "재사용 대기시간 45초"] },
];

const allItems = [...items, ...avatarItems];

export function ShopScreen({ gateway, player, onPlayerChange, onBack, initialCategory = "cpu" }: Props) {
  const [category, setCategory] = useState<Category>(initialCategory);
  const [message, setMessage] = useState("");
  const select = async (item: ShopItem) => {
    try {
      const equipTarget = item.category === "cpu" ? "theme" : item.category === "avatar" ? "avatar" : undefined;
      const updated = await gateway.buyItem(player, item.id, item.price, equipTarget);
      onPlayerChange(updated);
      setMessage(item.category === "cpu" || item.category === "avatar" ? `${item.name}을 장착했습니다.` : `${item.name}을 구매했습니다.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "구매하지 못했습니다."); }
  };

  const visibleItems = allItems.filter((item) => item.category === category);
  return <section className="sub-screen shop-screen">
    <header className="sub-header"><button className="icon-button" onClick={onBack}><ArrowLeft /></button><div><p className="eyebrow">SYSTEM PARTS MARKET</p><h1>CPU <span>상점</span></h1></div><div className="coin-wallet"><Coins /> {player.coins.toLocaleString()}</div></header>
    <div className="shop-tabs">{categories.map((tab) => <button className={category === tab.id ? "active" : ""} key={tab.id} onClick={() => setCategory(tab.id)}><strong>{tab.label}</strong><small>{tab.description}</small></button>)}</div>
    <div className={`shop-grid expanded ${category === "avatar" ? "avatar-shop-grid" : ""}`}>{visibleItems.map((item) => {
      const owned = player.purchasedItems.includes(item.id);
      const equipable = item.category === "cpu" || item.category === "avatar";
      const equipped = item.category === "cpu" ? player.equippedTheme === item.id : item.category === "avatar" && player.equippedAvatar === item.id;
      return <article className={`theme-card panel ${equipped ? "equipped" : ""}`} key={item.id}>
        <div className="theme-preview" style={item.themeColors ? { background: `radial-gradient(circle at 50% 45%, ${item.themeColors[0]}, ${item.themeColors[1]} 40%, #071019 72%)` } : undefined}>{item.avatarId ? <AvatarArt avatarId={item.avatarId} size={88} /> : <div>{item.symbol}</div>}</div>
        <p className="panel-code">{category.toUpperCase()} MODULE</p><h2>{item.name}</h2><p className="item-subtitle">{item.subtitle}</p><ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
        <button className={owned ? "secondary-button" : "primary-button"} onClick={() => select(item)} disabled={owned && !equipable}>{equipped ? <><Check size={18} /> 장착 중</> : owned && equipable ? "장착하기" : owned ? <><Check size={18} /> 보유 중</> : `${item.price.toLocaleString()} 코인`}</button>
      </article>;
    })}</div>
    {message && <div className="toast">{message}</div>}
  </section>;
}
