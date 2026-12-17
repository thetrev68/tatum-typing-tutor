import { useState, useCallback } from 'react';

/**
 * Custom hook for persisting state to localStorage
 * Automatically syncs state with localStorage on changes
 */
const useLocalStorage = (key, initialValue) => {
  // Get initial value from localStorage or use provided initial value
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage whenever value changes
  const setValue = useCallback((value) => {
    setStoredValue(currentValue => {
      const valueToStore = typeof value === 'function' ? value(currentValue) : value;
      try {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
      return valueToStore;
    });
  }, [key]);

  return [storedValue, setValue];
};

/**
 * Hook for managing game statistics and high scores
 */
export const useGameStats = () => {
  const [stats, setStats] = useLocalStorage('critter-rescue-stats', {
    totalGamesPlayed: 0,
    totalWordsTyped: 0,
    totalPerfectWords: 0,
    highestStreak: 0,
    bestAccuracy: 0,
    gamesWon: 0,
    lastPlayed: null,
    achievements: []
  });

  // Update stats after a game
  const recordGame = (wordsCompleted, perfectWords, maxStreak, accuracy, didWin) => {
    setStats(prev => ({
      ...prev,
      totalGamesPlayed: prev.totalGamesPlayed + 1,
      totalWordsTyped: prev.totalWordsTyped + wordsCompleted,
      totalPerfectWords: prev.totalPerfectWords + perfectWords,
      highestStreak: Math.max(prev.highestStreak, maxStreak),
      bestAccuracy: Math.max(prev.bestAccuracy, accuracy),
      gamesWon: didWin ? prev.gamesWon + 1 : prev.gamesWon,
      lastPlayed: new Date().toISOString()
    }));
  };

  // Reset all stats
  const resetStats = () => {
    setStats({
      totalGamesPlayed: 0,
      totalWordsTyped: 0,
      totalPerfectWords: 0,
      highestStreak: 0,
      bestAccuracy: 0,
      gamesWon: 0,
      lastPlayed: null,
      achievements: []
    });
  };

  return { stats, recordGame, resetStats };
};

/**
 * Hook for managing user preferences
 */
export const usePreferences = () => {
  const [preferences, setPreferences] = useLocalStorage('critter-rescue-preferences', {
    showKeyboardHints: true,
    showUpperCaseKeyboard: false,
    musicEnabled: true
  });

  const toggleMusic = () => {
    setPreferences(previous => ({ ...previous, musicEnabled: previous.musicEnabled === false }));
  };

  return { preferences, toggleMusic };
};
