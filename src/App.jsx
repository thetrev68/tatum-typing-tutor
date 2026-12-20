import { useCallback, useEffect, useRef, useState } from 'react';
import { makeRescueRound } from './data/rescue';
import { useGameSounds } from './hooks/useGameSounds';
import { useTypingEngine } from './hooks/useTypingEngine';
import { useGameStats, usePreferences } from './hooks/useLocalStorage';
import { WordDisplay } from './components/WordDisplay';
import { Keyboard } from './components/Keyboard';
import { WinScreen } from './components/WinScreen';
import { StatsDisplay } from './components/StatsDisplay';
import { RescueCard, RescueTrail } from './components/RescueTrail';

function App() {
  const { stats, recordGame, resetStats } = useGameStats();
  const { preferences, toggleMusic } = usePreferences();
  const musicEnabled = preferences.musicEnabled !== false;

  const [gameState, setGameState] = useState('menu');
  const { playWordCheer, playError, playKeyClick, playVictory, speakWord } = useGameSounds(
    gameState === 'playing' && musicEnabled
  );
  const [rescueRound, setRescueRound] = useState(null);
  const [currentWord, setCurrentWord] = useState('');
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [perfectWordsCount, setPerfectWordsCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [wordHasError, setWordHasError] = useState(false);
  const [retryLetter, setRetryLetter] = useState(false);
  const [mascotMood, setMascotMood] = useState('neutral');

  const roundTimers = useRef(new Set());
  const moodTimer = useRef(null);

  const clearRoundTimers = useCallback(() => {
    roundTimers.current.forEach(timer => window.clearTimeout(timer));
    roundTimers.current.clear();
    window.clearTimeout(moodTimer.current);
  }, []);

  useEffect(() => clearRoundTimers, [clearRoundTimers]);

  const scheduleRoundAction = (action, delay) => {
    const timer = window.setTimeout(() => {
      roundTimers.current.delete(timer);
      action();
    }, delay);
    roundTimers.current.add(timer);
  };

  const showWord = (word) => {
    setCurrentWord(word);
    setWordHasError(false);
    setRetryLetter(false);
    setMascotMood('neutral');
    speakWord(word);
  };

  const handleCorrectKey = (typedLetter, wordIsComplete) => {
    playKeyClick();
    speakWord(typedLetter);
    setRetryLetter(false);
    window.clearTimeout(moodTimer.current);

    if (!wordIsComplete) {
      setMascotMood('happy');
      moodTimer.current = window.setTimeout(() => setMascotMood('neutral'), 500);
    }
  };

  const handleErrorKey = () => {
    playError();
    setWordHasError(true);
    setStreak(0);
    setMascotMood('neutral');
    setRetryLetter(true);
  };

  const handleWordComplete = () => {
    playWordCheer();

    const newWordsCompleted = wordsCompleted + 1;
    const wasPerfect = !wordHasError;
    const totalPerfectWords = perfectWordsCount + Number(wasPerfect);
    const newStreak = wasPerfect ? streak + 1 : 0;
    const bestStreak = Math.max(maxStreak, newStreak);

    setWordsCompleted(newWordsCompleted);
    setPerfectWordsCount(totalPerfectWords);
    setStreak(newStreak);
    setMaxStreak(bestStreak);
    setMascotMood(wasPerfect ? 'celebrating' : 'excited');

    if (newWordsCompleted === rescueRound.words.length) {
      const finalAccuracy = Math.round(totalPerfectWords / newWordsCompleted * 100);
      recordGame(newWordsCompleted, totalPerfectWords, bestStreak, finalAccuracy, true);

      scheduleRoundAction(() => {
        setGameState('win');
        roundTimers.current.add(playVictory(`You rescued the ${rescueRound.critter.name}!`));
      }, 800);
      return;
    }

    scheduleRoundAction(() => showWord(rescueRound.words[newWordsCompleted]), 550);
  };

  const { cursor, isShake, hintedKey, handleKeyDown } = useTypingEngine(
    gameState === 'playing' ? currentWord : '',
    handleCorrectKey,
    handleErrorKey,
    handleWordComplete,
    preferences.showKeyboardHints !== false
  );

  const startRescue = () => {
    const round = makeRescueRound(rescueRound?.critter);
    clearRoundTimers();
    playKeyClick();
    setRescueRound(round);
    setGameState('playing');
    setStreak(0);
    setMaxStreak(0);
    setWordsCompleted(0);
    setPerfectWordsCount(0);
    showWord(round.words[0]);
  };

  const handleBackToMenu = () => {
    clearRoundTimers();
    setGameState('menu');
    setRescueRound(null);
  };

  return (
    <main className="critter-page flex min-h-dvh w-full select-none flex-col items-center gap-4 px-2 py-3 sm:gap-6 sm:px-5 sm:py-6">
      {import.meta.env.MODE === 'ranch' && (
        <a
          href="/games/"
          className="flex min-h-11 items-center self-start rounded-lg px-2 font-bold text-emerald-950 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-emerald-800"
        >
          Back to Games
        </a>
      )}
      <h1>
        <button
          type="button"
          className="rescue-title flex items-center gap-2 rounded-xl text-[1.9rem] leading-tight font-black tracking-tight text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-800 sm:gap-3 sm:text-5xl"
          onClick={() => speakWord('Critter Rescue')}
          title="Listen to the title"
        >
          <img alt="" src={`${import.meta.env.BASE_URL}favicon.svg`} className="size-9 sm:size-12" />
          Critter Rescue
        </button>
      </h1>

      {gameState === 'menu' && (
        <div className="grid w-full max-w-4xl gap-3 sm:gap-5 md:mt-[clamp(1rem,7vh,4rem)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <RescueCard onStart={startRescue} />
          <StatsDisplay stats={stats} onReset={resetStats} />
        </div>
      )}

      {gameState !== 'menu' && (
        <div className="flex w-full max-w-4xl flex-col rounded-2xl border border-emerald-200 bg-emerald-50/95 shadow-[0_18px_38px_-24px_#0b4431] sm:rounded-3xl">
          {gameState === 'playing' ? (
            <div className="flex flex-col items-center gap-3 px-2 pt-2 pb-4 sm:gap-5 sm:px-6 sm:pt-4 sm:pb-8">
              <div className="flex w-full max-w-3xl items-start justify-between gap-1.5">
                <button
                  type="button"
                  onClick={handleBackToMenu}
                  className="min-h-10 rounded-lg px-2 py-2 font-bold whitespace-nowrap text-emerald-950 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-emerald-800"
                >
                  <span aria-hidden="true">← </span>Quit
                </button>
                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-label="Background music"
                  aria-pressed={musicEnabled}
                  className={`min-h-10 rounded-xl border px-2 py-1.5 text-sm font-bold whitespace-nowrap text-emerald-950 hover:bg-emerald-100 sm:px-3 ${
                    musicEnabled ? 'border-emerald-300 bg-emerald-100' : 'border-emerald-200 bg-white'
                  }`}
                >
                  Music {musicEnabled ? 'on' : 'off'}
                </button>
                <button
                  type="button"
                  onClick={() => speakWord(currentWord)}
                  aria-label={`Say word: ${currentWord}`}
                  className="flex min-h-10 items-center gap-1.5 rounded-xl border-2 border-emerald-200 bg-white px-2 py-1.5 text-sm font-bold whitespace-nowrap text-emerald-950 hover:bg-emerald-100 active:bg-emerald-200 sm:gap-2 sm:px-4 sm:text-base"
                >
                  <span aria-hidden="true">🔊</span> Say word
                </button>
              </div>

              <RescueTrail
                critter={rescueRound.critter}
                completed={wordsCompleted}
                total={rescueRound.words.length}
                mood={mascotMood}
              />

              <div className="flex w-full flex-col items-center gap-3 sm:gap-4">
                <div className="w-full max-w-2xl px-1">
                  <WordDisplay word={currentWord} cursor={cursor} isShake={isShake} />
                  <p role="status" className={`min-h-6 text-center text-sm font-bold ${retryLetter ? 'text-rose-800' : 'text-emerald-950'}`}>
                    {retryLetter ? 'Try that letter again.' : 'Type the word to take a step.'}
                  </p>
                </div>

                <div className="w-full max-w-3xl">
                  <Keyboard
                    targetKey={hintedKey}
                    onKeyPress={handleKeyDown}
                    displayUpperCase={preferences.showUpperCaseKeyboard}
                  />
                </div>
              </div>
            </div>
          ) : (
            <WinScreen
              wordsCompleted={wordsCompleted}
              perfectWords={perfectWordsCount}
              rescueCritter={rescueRound.critter}
              onPlayAgain={startRescue}
              onMenu={handleBackToMenu}
            />
          )}
        </div>
      )}
    </main>
  );
}

export default App;
