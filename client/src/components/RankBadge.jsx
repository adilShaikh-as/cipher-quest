import { Shield, Crown, Gem, Flame, Sparkles, Star } from 'lucide-react';
import { getRankTheme } from '../config/rankThemes';

const rankIcons = {
  Bronze: Shield,
  Silver: Shield,
  Gold: Crown,
  Diamond: Gem,
  Master: Flame,
  Arcane: Sparkles,
};

const RankBadge = ({ rank = 'Bronze', stars = 0, showStars = false, size = 'md' }) => {
  const theme = getRankTheme(rank);
  const Icon = rankIcons[rank] || Shield;

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-1 text-xs gap-1.5'
      : size === 'lg'
      ? 'px-4 py-2 text-base gap-2.5'
      : 'px-3 py-1.5 text-sm gap-2';

  return (
    <div className="inline-flex flex-col items-start gap-1.5">
      <div
        className={`inline-flex items-center rounded-lg border font-bold tracking-wider uppercase ${theme.badgeBg} ${theme.badgeBorder} ${theme.accentText} ${sizeClasses}`}
      >
        <Icon className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        <span>{rank}</span>
      </div>

      {showStars && (
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${i < stars ? theme.starColor : 'text-slate-700'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RankBadge;