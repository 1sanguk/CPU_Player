import { getAvatar } from "../domain/avatarCatalog";

export function AvatarArt({ avatarId, label, size = 42 }: { avatarId?: string | null; label?: string; size?: number }) {
  const avatar = getAvatar(avatarId);
  return <svg className="avatar-art" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={label ?? avatar.name}>
    <defs><linearGradient id={`g-${avatar.id}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={avatar.primary} /><stop offset="1" stopColor={avatar.deep} /></linearGradient></defs>
    <rect width="100" height="100" rx={avatar.pattern % 2 ? 18 : 8} fill={avatar.deep} />
    <path d={avatar.pattern % 3 === 0 ? "M8 28H92M8 72H92" : avatar.pattern % 3 === 1 ? "M28 8V92M72 8V92" : "M12 12L88 88M88 12L12 88"} stroke={avatar.primary} strokeOpacity=".32" strokeWidth="4" />
    <rect x="20" y="22" width="60" height="56" rx={avatar.pattern % 2 ? 24 : 10} fill={`url(#g-${avatar.id})`} stroke={avatar.primary} strokeWidth="3" />
    <circle cx="37" cy="46" r="6" fill="#061016" /><circle cx="63" cy="46" r="6" fill="#061016" />
    <path d={avatar.pattern % 2 ? "M36 63Q50 72 64 63" : "M37 65H63"} fill="none" stroke="#061016" strokeWidth="5" strokeLinecap="round" />
    <text x="50" y="18" fill={avatar.primary} fontSize="14" fontWeight="800" textAnchor="middle">{avatar.symbol}</text>
  </svg>;
}
