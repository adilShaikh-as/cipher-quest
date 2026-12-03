import { Link } from 'react-router-dom';
import { Shield, Terminal, Trophy, Flame, ChevronRight, Code2 } from 'lucide-react';
import brandConfig from '../config/brandConfig';

const ranks = [
  { name: 'Bronze', color: 'border-amber-700/60 text-amber-500 bg-amber-950/20' },
  { name: 'Silver', color: 'border-slate-400/60 text-slate-300 bg-slate-800/30' },
  { name: 'Gold', color: 'border-yellow-500/60 text-yellow-400 bg-yellow-950/20' },
  { name: 'Diamond', color: 'border-sky-400/60 text-sky-300 bg-sky-950/20' },
  { name: 'Master', color: 'border-rose-500/60 text-rose-400 bg-rose-950/20' },
  { name: 'Arcane', color: 'border-purple-400/60 text-purple-300 bg-purple-950/30' },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <span className="font-bold text-xl tracking-wider">{brandConfig.appName}</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-sm font-bold transition"
            >
              Start Mission
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono uppercase tracking-widest mb-6">
          <Flame className="w-3.5 h-3.5" />
          Competitive Coding Arena {brandConfig.version}
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight">
          Don&apos;t Just Practice Code.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-400 to-purple-400">
            Conquer Real-World Missions.
          </span>
        </h1>

        <p className="text-slate-400 text-lg max-w-2xl mt-6">
          {brandConfig.tagline} Solve story-driven engineering crises, pass hidden test cases,
          unlock dynamic rank themes, and climb from Bronze to Arcane.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <Link
            to="/register"
            className="px-7 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold flex items-center gap-2 transition shadow-lg shadow-cyan-500/20"
          >
            Enter the Arena
            <ChevronRight className="w-5 h-5" />
          </Link>
          <Link
            to="/login"
            className="px-7 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold transition"
          >
            Agent Login
          </Link>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mt-20 text-left">
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <Terminal className="w-8 h-8 text-cyan-400 mb-4" />
            <h3 className="text-lg font-bold mb-2">5 Real-World Missions</h3>
            <p className="text-sm text-slate-400">
              Tackle Cybersecurity, Fraud Detection, Hospital Emergency, Space Rescue, and Advanced Security scenarios.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <Code2 className="w-8 h-8 text-purple-400 mb-4" />
            <h3 className="text-lg font-bold mb-2">Pro Code Execution</h3>
            <p className="text-sm text-slate-400">
              Write C, C++, Java, Python, or JavaScript in Monaco Editor with automated Judge0 judging and hidden test cases.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800">
            <Trophy className="w-8 h-8 text-amber-400 mb-4" />
            <h3 className="text-lg font-bold mb-2">Dynamic Rank Themes</h3>
            <p className="text-sm text-slate-400">
              Earn 5 stars per tier, beat Promotion Challenges, and watch your entire dashboard transform with your rank.
            </p>
          </div>
        </div>

        {/* 6-Rank Preview Strip */}
        <div className="max-w-5xl w-full mt-14">
          <p className="text-xs font-mono uppercase tracking-widest text-slate-500 mb-4">
            6 Competitive Tiers
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {ranks.map((rank) => (
              <div
                key={rank.name}
                className={`py-2.5 px-3 rounded-xl border text-sm font-bold tracking-wide ${rank.color}`}
              >
                {rank.name}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;