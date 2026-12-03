import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Trophy, Zap, Target, Award, Star, Calendar, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getRankTheme } from '../config/rankThemes';
import RankBadge from '../components/RankBadge';

const ProfilePage = () => {
  const { username } = useParams();
  const { user } = useAuth();

  const targetUsername = username || user?.username;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!targetUsername) return;
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await api.get(`/leaderboard/profile/${targetUsername}`);
        setProfile(data.profile);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load player profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [targetUsername]);

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-sm tracking-widest text-slate-400 animate-pulse">
        LOADING AGENT DOSSIER...
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-4">
        <p className="text-red-400">{error || 'Profile not found'}</p>
        <Link to="/leaderboard" className="text-sm text-cyan-400 hover:underline">
          ← Back to Leaderboard
        </Link>
      </div>
    );
  }

  // Render this profile using THIS player's own rank theme!
  const playerTheme = getRankTheme(profile.currentRank);

  return (
    <div className="space-y-8">
      {username && (
        <Link
          to="/leaderboard"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Leaderboard
        </Link>
      )}

      {/* Profile Hero Card */}
      <div
        className={`p-6 sm:p-8 rounded-2xl bg-gradient-to-r ${playerTheme.bannerGradient} border ${playerTheme.profileBorder} flex flex-col md:flex-row md:items-center justify-between gap-6`}
      >
        <div className="flex items-center gap-5">
          <div
            className={`w-20 h-20 rounded-2xl bg-slate-950 border-2 ${playerTheme.profileBorder} flex items-center justify-center text-2xl font-extrabold uppercase ${playerTheme.accentText}`}
          >
            {profile.username.slice(0, 2)}
          </div>

          <div>
            <p className={`text-xs font-mono uppercase tracking-widest ${playerTheme.accentText}`}>
              {playerTheme.tagline}
            </p>
            <h1 className="text-3xl font-extrabold text-white">{profile.username}</h1>
            <p className="text-sm text-slate-400">{profile.name}</p>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Joined {new Date(profile.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <RankBadge
            rank={profile.currentRank}
            stars={profile.rankStars}
            showStars
            size="lg"
          />
          <span className="text-xs font-mono text-slate-300 mt-1">
            Global Rank: <strong className={playerTheme.accentText}>#{profile.globalPosition}</strong>
          </span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${playerTheme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Competitive Score</span>
            <Trophy className={`w-5 h-5 ${playerTheme.accentText}`} />
          </div>
          <p className="text-2xl font-extrabold text-slate-100">{profile.competitiveScore}</p>
        </div>

        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${playerTheme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Total XP</span>
            <Zap className={`w-5 h-5 ${playerTheme.accentText}`} />
          </div>
          <p className="text-2xl font-extrabold text-slate-100">{profile.xp} XP</p>
        </div>

        <div className={`p-5 rounded-2xl bg-slate-900/80 border ${playerTheme.cardBorder}`}>
          <div className="flex items-center justify-between text-slate-400 text-sm mb-2">
            <span>Missions Cleared</span>
            <Target className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-extrabold text-slate-100">
            {profile.completedMissions?.length || 0} / 5
          </p>
        </div>
      </div>

      {/* Completed Missions & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 rounded-2xl bg-slate-900/80 border ${playerTheme.cardBorder} space-y-4`}>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-400" />
            Completed Missions
          </h2>

          {profile.completedMissions?.length > 0 ? (
            <div className="space-y-3">
              {profile.completedMissions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-slate-100 text-sm">
                      {item.mission?.title || 'Mission'}
                    </p>
                    <p className="text-xs text-slate-400">{item.mission?.category}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {[...Array(3)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < (item.missionStars || 3)
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No missions completed yet.</p>
          )}
        </div>

        <div className={`p-6 rounded-2xl bg-slate-900/80 border ${playerTheme.cardBorder} space-y-4`}>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-400" />
            Unlocked Achievements
          </h2>

          {profile.achievements?.length > 0 ? (
            <div className="space-y-3">
              {profile.achievements.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800"
                >
                  <p className="font-bold text-slate-100 text-sm">
                    {item.achievement?.name}
                  </p>
                  <p className="text-xs text-slate-400">{item.achievement?.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Achievements will unlock automatically in Phase 16!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;