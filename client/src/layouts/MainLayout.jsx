import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, LayoutDashboard, Target, Trophy, Award, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRankTheme } from '../context/ThemeContext';
import RankBadge from '../components/RankBadge';
import brandConfig from '../config/brandConfig';

const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, activeRank } = useRankTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Missions', path: '/missions', icon: Target },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Achievements', path: '/achievements', icon: Award },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Gaming Navbar */}
      <header className={`sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b ${theme.cardBorder}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 group">
            <div className={`w-9 h-9 rounded-lg border flex items-center justify-center transition ${theme.badgeBg} ${theme.badgeBorder}`}>
              <Shield className={`w-5 h-5 ${theme.accentText}`} />
            </div>
            <span className="font-bold text-lg tracking-wider text-slate-100">
              {brandConfig.appName}
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? theme.navActive
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2.5">
              <RankBadge rank={activeRank} size="sm" />
              <span className={`text-xs font-mono font-semibold ${theme.accentText}`}>
                {user?.xp || 0} XP
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-lg bg-slate-800/70 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-700 hover:border-red-500/40 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;