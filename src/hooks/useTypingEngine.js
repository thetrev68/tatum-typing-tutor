import { useState, useEffect, useCallback, useRef } from 'react';

const HINT_DELAY_MS = 2000;

export const useTypingEngine = (targetWord, onCorrect, onError, onComplete, hintsEnabled) => {
  const [cursor, setCursor] = useState(0);
  const [isShake, setIsShake] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const shakeTimer = useRef(null);

  // Reset cursor when word changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCursor(0);
    setIsShake(false);
    setShowHint(false);
    return () => window.clearTimeout(shakeTimer.current);
  }, [targetWord]);

  useEffect(() => {
    if (!hintsEnabled || cursor >= targetWord.length) return;

    const timer = window.setTimeout(() => setShowHint(true), HINT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [targetWord, cursor, hintsEnabled]);

  const handleKeyDown = useCallback((e) => {
    if (e.repeat) return;

    // Leave shortcuts and keyboard activation of buttons to the browser.
    if (e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === ' ' && e.target instanceof HTMLButtonElement) return;

    // Prevent typing if already done
    if (cursor >= targetWord.length) return;

    const targetChar = targetWord[cursor].toLowerCase();
    const typedChar = e.key.toLowerCase();
    window.clearTimeout(shakeTimer.current);

    if (typedChar === targetChar) {
      // Correct!
      const nextCursor = cursor + 1;
      const wordIsComplete = nextCursor === targetWord.length;
      setIsShake(false);
      setShowHint(false);
      onCorrect(targetChar, wordIsComplete);
      setCursor(nextCursor);

      if (wordIsComplete) {
        onComplete();
      }
    } else {
      // Wrong!
      onError();
      setIsShake(true);
      shakeTimer.current = window.setTimeout(() => setIsShake(false), 300);
    }
  }, [cursor, targetWord, onCorrect, onError, onComplete]);

  // Attach listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const hintedKey = hintsEnabled && showHint ? targetWord[cursor] : undefined;
  return { cursor, isShake, hintedKey, handleKeyDown };
};
