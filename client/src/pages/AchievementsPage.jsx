import { useEffect, useState } from 'react';
import { Award, Zap, Target, Flame, Star, Shield, Lock, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRankTheme } from '../context/ThemeContext';

const iconMap = {
  zap: Zap,
  target: Target,
  flame: Flame,
  star: Star,
  shield: Shield,
  trophy: Award,
};

const AchievementsPage = () => {
  const [achievements, setAchievements] = useState([]);
  const [stats, setStats] = useState({ unlockedCount: 0, totalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { fetchUser } = useAuth();
  const { theme } = useRankTheme();

  useEffect(() => {
    const loadAchievements = async () => {
      try {
        const { data } = await api.get('/achievements');
        setAchievements(data.achievements);
        setStats({
          unlockedCount: data.unlockedCount,
          totalCount: data.totalCount,
        });
        await fetchUser(); // Sync navbar XP & achievement count
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load achievements');
      } finally {
        setLoading(false);
      }
    };
    loadAchievements();
  }, []);

  const completionPercent =
    stats.totalCount > 0 ? Math.round((stats.unlockedCount / stats.totalCount) * 100) : 0;

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-sm tracking-widest text-slate-400 animate-pulse">
        LOADING TROPHY ROOM...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-xs font-mono uppercase tracking-widest mb-1 ${theme.accentText}`}>
            Career Milestones
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Award className={`w-8 h-8 ${theme.accentText}`} />
            Achievements
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Unlock badges by solving challenges, clearing missions, and climbing competitive tiers.
          </p>
        </div>

        <div className="text-xs font-mono px-4 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200">
          Unlocked: <strong className={theme.accentText}>{stats.unlockedCount}</strong> /{' '}
          {stats.totalCount} ({completionPercent}%)
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className={`p-5 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <span>Trophy Completion</span>
          <span className={theme.accentText}>{completionPercent}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full bg-gradient-to-r ${theme.progressGradient} transition-all duration-500`}
            style={{ width: `${completionPercent}%` }}
          />
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {achievements.map((ach) => {
          const Icon = iconMap[ach.icon] || Award;
          return (
            <div
              key={ach.id}
              className={`p-6 rounded-2xl border transition-all ${
                ach.unlocked
                  ? `bg-slate-900/90 ${theme.profileBorder}`
                  : 'bg-slate-900/40 border-slate-800/80 opacity-65'
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center ${
                    ach.unlocked
                      ? `${theme.badgeBg} ${theme.badgeBorder} ${theme.accentText}`
                      : 'bg-slate-950 border-slate-800 text-slate-600'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                {ach.unlocked ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-500">
                    <Lock className="w-3 h-3" />
                    Locked
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-slate-100 mb-1">{ach.name}</h2>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">{ach.description}</p>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <span className={ach.unlocked ? theme.accentText : 'text-slate-500'}>
                  +{ach.xpBonus} XP Bonus
                </span>
                {ach.unlocked && ach.unlockedAt && (
                  <span className="text-slate-500">
                    {new Date(ach.unlockedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AchievementsPage;