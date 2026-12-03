import { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';
import { getRankTheme } from '../config/rankThemes';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const { user } = useAuth();
  // Optional preview rank so you can test all 6 themes visually
  const [previewRank, setPreviewRank] = useState(null);

  const activeRank = previewRank || user?.currentRank || 'Bronze';
  const theme = getRankTheme(activeRank);

  return (
    <ThemeContext.Provider value={{ theme, activeRank, previewRank, setPreviewRank }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useRankTheme = () => useContext(ThemeContext);