const confettiColors = ['#fbbf24', '#f97316', '#22c55e', '#0ea5e9', '#a855f7', '#ec4899'];
const confettiPieces = Array.from({ length: 64 }, (_, index) => ({
  left: `${(index + 0.5) / 64 * 100}%`,
  backgroundColor: confettiColors[index % confettiColors.length],
  '--confetti-drift': `${index * 53 % 201 - 100}px`,
  '--confetti-spin': `${(index % 2 ? -1 : 1) * (300 + index * 31 % 490)}deg`,
  '--confetti-delay': `${index * 17 % 31 * 0.025}s`,
  '--confetti-duration': `${2.1 + index * 11 % 10 * 0.14}s`
}));

export const WinScreen = ({ wordsCompleted, perfectWords, rescueCritter, onPlayAgain, onMenu }) => {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-10 overflow-hidden motion-reduce:hidden">
        {confettiPieces.map((style, index) => (
          <span key={index} className="confetti-piece" style={style} />
        ))}
      </div>
      <div className="flex flex-col items-center gap-4 px-4 py-5 motion-safe:animate-in sm:gap-6 sm:py-10">
        <div className="text-center">
          <h2 className="rescue-title text-3xl font-black text-emerald-950 sm:text-5xl">
            You rescued the {rescueCritter.name}!
          </h2>
          <p className="mt-2 text-xl font-bold text-emerald-950 sm:text-2xl">
            You typed {wordsCompleted} words!
          </p>
          {perfectWords > 0 && (
            <p className="mt-1 text-lg font-bold text-emerald-800">
              <span aria-hidden="true">⭐ </span>{perfectWords} perfect {perfectWords === 1 ? 'word' : 'words'}!
            </p>
          )}
        </div>

        <div aria-hidden="true" className="rescue-scene relative isolate grid size-36 shrink-0 place-items-center overflow-hidden rounded-full border-4 border-emerald-800 bg-emerald-950 sm:size-48">
          <div className="text-7xl sm:text-8xl">
            {rescueCritter.emoji}
          </div>
          <span className="absolute top-3 left-4 text-xl motion-safe:animate-bounce sm:text-3xl">⭐</span>
          <span className="absolute top-4 right-3 text-xl motion-safe:animate-bounce sm:text-3xl">✨</span>
          <span className="absolute bottom-4 left-4 text-lg motion-safe:animate-bounce sm:text-2xl">✨</span>
          <span className="absolute right-4 bottom-4 text-lg motion-safe:animate-bounce sm:text-2xl">⭐</span>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="rounded-full bg-emerald-800 px-6 py-3 text-lg font-black text-white shadow-[0_4px_0_#064e3b] transition-colors hover:bg-emerald-700 active:translate-y-1 active:shadow-none sm:text-xl"
          >
            Rescue Another
          </button>
          <button
            type="button"
            onClick={onMenu}
            className="rounded-full border-2 border-emerald-200 bg-white px-6 py-3 text-lg font-black text-emerald-950 transition-colors hover:bg-emerald-100 sm:text-xl"
          >
            Menu
          </button>
        </div>
      </div>
    </>
  );
};
