export const StatsDisplay = ({ stats, onReset }) => {
  const hasPlayed = stats.totalGamesPlayed > 0;
  const averageAccuracy = stats.totalWordsTyped > 0
    ? Math.round(stats.totalPerfectWords / stats.totalWordsTyped * 100)
    : 0;
  const metrics = [
    ['Games Played', stats.totalGamesPlayed],
    ['Games Won', stats.gamesWon],
    ['Words Typed', stats.totalWordsTyped],
    ['Perfect Words', stats.totalPerfectWords],
    ['Best Streak', stats.highestStreak],
    ['Average Accuracy', `${averageAccuracy}%`]
  ];

  return (
    <section aria-labelledby="stats-heading" className="flex flex-col rounded-3xl border-2 border-emerald-200 bg-emerald-50 p-4 text-emerald-950 shadow-[0_12px_24px_-20px_#0b4431] sm:p-6">
      <h2 id="stats-heading" className="rescue-title text-2xl font-black sm:text-3xl">Your Stats</h2>

      {hasPlayed ? (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-2.5">
            {metrics.map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse rounded-xl border border-emerald-200/80 bg-white/70 px-3 py-2">
                <dt className="text-sm font-semibold text-emerald-900">{label}</dt>
                <dd className="text-2xl leading-tight font-black tabular-nums text-emerald-800 sm:text-3xl">{value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all Critter Rescue stats on this browser?')) onReset();
            }}
            className="mt-2 min-h-10 self-end rounded-lg px-2 text-sm font-bold text-emerald-800 hover:bg-emerald-100 hover:text-emerald-950 focus-visible:outline-2 focus-visible:outline-emerald-800"
          >
            Reset All Stats
          </button>
        </>
      ) : (
        <p className="mt-3 font-semibold text-emerald-900">Finish a rescue to see your stats.</p>
      )}
    </section>
  );
};
