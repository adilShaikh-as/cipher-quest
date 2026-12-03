import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Target, Zap, ChevronRight, CheckCircle2, Code2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRankTheme } from '../context/ThemeContext';

const difficultyColors = {
  Easy: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Medium: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Hard: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
  Expert: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
};

const MissionsPage = () => {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user } = useAuth();
  const { theme } = useRankTheme();

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const { data } = await api.get('/missions');
        setMissions(data.missions);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load missions');
      } finally {
        setLoading(false);
      }
    };
    fetchMissions();
  }, []);

  const isMissionCompleted = (missionId) => {
    return user?.completedMissions?.some(
      (m) => (m.mission?._id || m.mission) === missionId
    );
  };

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-sm tracking-widest text-slate-400 animate-pulse">
        LOADING MISSION BRIEFINGS...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-xs font-mono uppercase tracking-widest mb-1 ${theme.accentText}`}>
            Season 1 Operations
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">Active Missions</h1>
          <p className="text-slate-400 text-sm mt-1">
            Select a real-world crisis, solve its coding challenges, and earn XP & Rank Stars.
          </p>
        </div>
        <div className="text-xs font-mono px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
          {missions.length} Operations Available
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Missions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {missions.map((mission) => {
          const completed = isMissionCompleted(mission._id);
          return (
            <div
              key={mission._id}
              className={`group rounded-2xl bg-slate-900/80 border ${theme.cardBorder} hover:border-slate-500 p-6 flex flex-col justify-between transition-all duration-200`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Target className={`w-3.5 h-3.5 ${theme.accentText}`} />
                    Mission 0{mission.order}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                      difficultyColors[mission.difficulty] || difficultyColors.Easy
                    }`}
                  >
                    {mission.difficulty}
                  </span>
                </div>

                <p className={`text-xs font-semibold uppercase tracking-wide mb-1 ${theme.accentText}`}>
                  {mission.category}
                </p>
                <h2 className="text-xl font-bold text-slate-100 mb-2 flex items-center gap-2">
                  {mission.title}
                  {completed && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed mb-5">
                  {mission.description}
                </p>

                {/* Concept Tags */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {mission.programmingConcepts?.map((concept) => (
                    <span
                      key={concept}
                      className="text-[11px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-400"
                    >
                      {concept}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className={`flex items-center gap-1 font-bold ${theme.accentText}`}>
                    <Zap className="w-3.5 h-3.5" />
                    {mission.xpReward} XP
                  </span>
                  <span className="flex items-center gap-1">
                    <Code2 className="w-3.5 h-3.5" />
                    {mission.challenges?.length || 0} Challenge(s)
                  </span>
                </div>

                <Link
                  to={`/missions/${mission.slug}`}
                  className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${theme.buttonBg}`}
                >
                  Briefing
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MissionsPage;