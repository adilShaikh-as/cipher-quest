import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Globe, Code2, Zap, Play } from 'lucide-react';
import api from '../services/api';
import { useRankTheme } from '../context/ThemeContext';

const MissionDetailsPage = () => {
  const { slug } = useParams();
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { theme } = useRankTheme();

  useEffect(() => {
    const fetchMission = async () => {
      try {
        const { data } = await api.get(`/missions/${slug}`);
        setMission(data.mission);
      } catch (err) {
        setError(err.response?.data?.message || 'Mission not found');
      } finally {
        setLoading(false);
      }
    };
    fetchMission();
  }, [slug]);

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-sm tracking-widest text-slate-400 animate-pulse">
        DECRYPTING MISSION FILE...
      </div>
    );
  }

  if (error || !mission) {
    return (
      <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <p className="text-red-400">{error || 'Mission not found'}</p>
        <Link to="/missions" className="text-sm text-cyan-400 hover:underline">
          ← Back to Missions
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        to="/missions"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to All Missions
      </Link>

      {/* Mission Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl bg-gradient-to-r ${theme.bannerGradient} border ${theme.profileBorder}`}>
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className={`text-xs font-mono uppercase tracking-widest ${theme.accentText}`}>
            Mission 0{mission.order} • {mission.category}
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-950/70 border border-slate-700 text-slate-300">
            {mission.difficulty}
          </span>
          <span className={`text-xs font-bold flex items-center gap-1 ${theme.accentText}`}>
            <Zap className="w-3.5 h-3.5" /> {mission.xpReward} XP Reward
          </span>
        </div>

        <h1 className="text-3xl font-extrabold text-white mb-2">{mission.title}</h1>
        <p className="text-slate-300 max-w-3xl">{mission.description}</p>
      </div>

      {/* Story & Real-World Context */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`p-6 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className={`w-5 h-5 ${theme.accentText}`} />
            <h2 className="text-lg font-bold">Story Briefing</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{mission.story}</p>
        </div>

        <div className={`p-6 rounded-2xl bg-slate-900/80 border ${theme.cardBorder}`}>
          <div className="flex items-center gap-2 mb-3">
            <Globe className={`w-5 h-5 ${theme.accentText}`} />
            <h2 className="text-lg font-bold">Real-World Engineering Context</h2>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{mission.realWorldScenario}</p>
        </div>
      </div>

      {/* Challenges List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Code2 className={`w-5 h-5 ${theme.accentText}`} />
          Mission Challenges
        </h2>

        <div className="space-y-3">
          {mission.challenges?.map((challenge, index) => (
            <div
              key={challenge._id}
              className={`p-5 rounded-xl bg-slate-900/80 border ${theme.cardBorder} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div>
                <div className="flex items-center gap-2.5 mb-1">
                  <span className="text-xs font-mono text-slate-500">0{index + 1}</span>
                  <h3 className="text-lg font-bold text-slate-100">{challenge.title}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                    {challenge.difficulty}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{challenge.realWorldContext}</p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className={`text-sm font-mono font-bold ${theme.accentText}`}>
                  +{challenge.xpReward} XP
                </span>
                <Link
                  to={`/challenge/${challenge._id}`}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition ${theme.buttonBg}`}
                >
                  <Play className="w-4 h-4" />
                  Launch Challenge
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MissionDetailsPage;