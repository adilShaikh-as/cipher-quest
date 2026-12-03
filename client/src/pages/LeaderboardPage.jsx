import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Crown, Medal, Zap, Target } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRankTheme } from '../context/ThemeContext';
import RankBadge from '../components/RankBadge';

const LeaderboardPage = () => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user } = useAuth();
  const { theme } = useRankTheme();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await api.get('/leaderboard');
        setPlayers(data.leaderboard);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getPositionBadge = (pos) => {
    if (pos === 1) {
      return (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-yellow-500/20 border border-yellow-400/60 text-yellow-400 font-extrabold">
          <Crown className="w-4 h-4" />
        </span>
      );
    }
    if (pos === 2) {
      return (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-400/20 border border-slate-300/60 text-slate-200 font-extrabold">
          <Medal className="w-4 h-4" />
        </span>
      );
    }
    if (pos === 3) {
      return (
        <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-amber-700/20 border border-amber-600/60 text-amber-500 font-extrabold">
          <Medal className="w-4 h-4" />
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 font-mono text-sm font-bold text-slate-400">
        #{pos}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="py-20 text-center font-mono text-sm tracking-widest text-slate-400 animate-pulse">
        LOADING GLOBAL RANKINGS...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-xs font-mono uppercase tracking-widest mb-1 ${theme.accentText}`}>
            Competitive Standings
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Trophy className={`w-8 h-8 ${theme.accentText}`} />
            Global Leaderboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Verified rankings ordered by Competitive Score and Total XP. Click any agent to inspect their profile.
          </p>
        </div>
        <div className="text-xs font-mono px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
          {players.length} Ranked Agents
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* Leaderboard Table */}
      <div className={`rounded-2xl bg-slate-900/80 border ${theme.cardBorder} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-800 text-xs font-mono uppercase tracking-wider text-slate-400">
                <th className="py-4 px-5">Rank</th>
                <th className="py-4 px-5">Agent</th>
                <th className="py-4 px-5">Tier</th>
                <th className="py-4 px-5 text-center">Missions</th>
                <th className="py-4 px-5 text-right">XP</th>
                <th className="py-4 px-5 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {players.map((player) => {
                const isMe = player.username === user?.username;
                return (
                  <tr
                    key={player.id}
                    className={`transition ${
                      isMe
                        ? 'bg-slate-800/60'
                        : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="py-4 px-5">{getPositionBadge(player.position)}</td>

                    <td className="py-4 px-5">
                      <Link
                        to={`/profile/${player.username}`}
                        className="flex items-center gap-3 group"
                      >
                        <div className="w-9 h-9 rounded-full bg-slate-950 border border-slate-700 flex items-center justify-center font-bold text-xs uppercase text-slate-200 group-hover:border-cyan-400 transition">
                          {player.username.slice(0, 2)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-100 group-hover:text-cyan-400 transition flex items-center gap-2">
                            {player.username}
                            {isMe && (
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                You
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">{player.name}</div>
                        </div>
                      </Link>
                    </td>

                    <td className="py-4 px-5">
                      <RankBadge rank={player.currentRank} size="sm" />
                    </td>

                    <td className="py-4 px-5 text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-slate-300">
                        <Target className="w-3.5 h-3.5 text-emerald-400" />
                        {player.completedMissionsCount} / 5
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right font-mono text-slate-200">
                      <span className="inline-flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        {player.xp}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right font-mono font-extrabold text-base text-slate-100">
                      {player.competitiveScore}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;