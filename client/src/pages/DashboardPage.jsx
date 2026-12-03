import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Target, Trophy, Award, ShieldAlert, ArrowRight, Palette } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRankTheme } from '../context/ThemeContext';
import { RANK_ORDER } from '../config/rankThemes';
import RankBadge from '../components/RankBadge';

const DashboardPage = () => {
  const { user } = useAuth();
  const { theme, activeRank, previewRank, setPreviewRank } = useRankTheme();
  const navigate = useNavigate();

  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');

  const totalStars = 5;
  const currentStars = user?.rankStars || 0;
  const completedCount = user?.completedMissions?.length || 0;
  const achievementsCount = user?.achievements?.length || 0;
  const progressPercent = (currentStars / totalStars) * 100;

  const handleLaunchPromotion = async () => {
    setPromoLoading(true);
    setPromoError('');
    try {
      const { data } = await api.get('/challenges/promotion/next');
      if (data.challenge?._id) {
        navigate(`/challenge/${data.challenge._id}`);
      }
    } catch (err) {
      setPromoError(err.response?.data?.message || 'Could not load promotion challenge.');
    } finally {
      setPromoLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Dynamic Rank-Themed Welcome Banner */}
      <div
        className={`p-6 sm:p-8 rounded-2xl bg-gradient-to-r ${theme.bannerGradient} border ${theme.profileBorder} flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all duration-300`}
      >
        <div>
          <p className={`text-xs font-mono uppercase tracking-widest mb-1 ${theme.accentText}`}>
            {theme.tagline} • Agent Command Center
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, <span className={theme.accentText}>{user?.username}</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Complete missions to earn XP, Rank Stars, and unlock your next promotion challenge.
          </p>
        </div>

        <Link
          to="/missions"
          className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold transition shrink-0 ${theme.buttonBg}`}
        >
          Launch Missions
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-3">
            <span>Current Rank</span>
            <Trophy className={`w-5 h-5 ${theme.accentText}`} />
          </div>
          <RankBadge rank={activeRank} stars={currentStars} showStars size="md" />
        </div>

        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Total XP</span>
            <Zap className={`w-5 h-5 ${theme.accentText}`} />
          </div>
          <p className="text-2xl font-extrabold text-slate-100">{user?.xp || 0} XP</p>
          <p className="text-xs text-slate-500 mt-2">
            Competitive Score: {user?.competitiveScore || 0}
          </p>
        </div>

        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Missions Cleared</span>
            <Target className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-100">{completedCount} / 5</p>
          <p className="text-xs text-slate-500 mt-2">Season 1 Operations</p>
        </div>

        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Achievements</span>
            <Award className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-100">{achievementsCount}</p>
          <p className="text-xs text-slate-500 mt-2">Unlocked Badges</p>
        </div>
      </div>

      {/* Rank Progression Panel */}
      <div className={`p-6 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-bold">Next Rank Progression</h2>
          <span className={`text-sm font-mono ${theme.accentText}`}>
            {currentStars} / {totalStars} Rank Stars
          </span>
        </div>

        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
          <div
            className={`h-full bg-gradient-to-r ${theme.progressGradient} transition-all duration-500`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {user?.promotionEligible ? (
          <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
              <span className="text-sm text-amber-200 font-medium">
                Promotion Challenge Unlocked! Complete it to advance to the next rank.
              </span>
            </div>
            <button
              onClick={handleLaunchPromotion}
              disabled={promoLoading}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {promoLoading ? 'Loading...' : 'Attempt Now'}
            </button>
          </div>
        ) : (
          <p className="text-xs text-slate-400 mt-3">
            Earn {totalStars - currentStars} more Rank Star(s) by solving coding challenges to unlock your Promotion Challenge.
          </p>
        )}

        {promoError && <p className="text-xs text-red-400 mt-2">{promoError}</p>}
      </div>

      {/* Rank Theme Preview Bar (for testing & demoing all 6 themes) */}
      <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800/80">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-300">
            <Palette className={`w-4 h-4 ${theme.accentText}`} />
            <span>Preview Rank UI Themes</span>
          </div>
          {previewRank && (
            <button
              onClick={() => setPreviewRank(null)}
              className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
            >
              Reset to actual rank ({user?.currentRank})
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {RANK_ORDER.map((rankName) => (
            <button
              key={rankName}
              onClick={() => setPreviewRank(rankName)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                activeRank === rankName
                  ? `${theme.badgeBg} ${theme.badgeBorder} ${theme.accentText}`
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {rankName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;