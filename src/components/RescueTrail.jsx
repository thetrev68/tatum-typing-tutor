import { Mascot } from './Mascot';

export const RescueCard = ({ onStart }) => (
  <section aria-label="Start a rescue" className="rescue-scene relative isolate flex flex-col justify-center overflow-hidden rounded-3xl border-2 border-emerald-800 bg-emerald-950 px-4 py-5 text-emerald-50 shadow-lg sm:px-6 sm:py-8">
    <div aria-hidden="true" className="relative mx-auto flex h-24 w-full max-w-[17rem] items-end justify-center sm:h-32">
      <span className="absolute bottom-1 left-0 -rotate-12 text-5xl sm:text-6xl">🌲</span>
      <span className="absolute right-0 bottom-2 rotate-12 text-4xl sm:text-5xl">🌲</span>
      <span className="grid size-24 place-items-center rounded-full border-4 border-amber-100/60 bg-amber-200 text-6xl shadow-[0_8px_0_#063c2b] sm:size-32 sm:text-7xl">🦊</span>
    </div>
    <div className="relative pt-4 text-center sm:pt-5">
      <p className="mx-auto max-w-xs font-semibold text-emerald-100 sm:text-lg">Type eight words to follow the trail and rescue a critter.</p>
      <button
        type="button"
        onClick={onStart}
        className="mt-4 min-h-12 rounded-full bg-amber-300 px-7 py-2 text-lg font-black text-emerald-950 shadow-[0_4px_0_#ad7628] hover:bg-amber-200 active:translate-y-1 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Start Rescue <span aria-hidden="true">→</span>
      </button>
    </div>
  </section>
);

export const RescueTrail = ({ critter, completed, total, mood }) => {
  const stoneSpacing = 100 / (total + 1);
  const markerPosition = (completed + 0.5) * stoneSpacing;
  const progressWidth = completed * stoneSpacing;

  return (
    <section aria-labelledby="trail-heading" className="rescue-scene relative isolate w-full max-w-3xl overflow-hidden rounded-2xl border-2 border-emerald-800 bg-emerald-950 px-3 pt-3 pb-4 text-white sm:rounded-3xl sm:px-6 sm:pt-4 sm:pb-5">
      <div className="relative flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="trail-heading" className="rescue-title text-xl font-black tracking-tight sm:text-3xl">
          Rescue the {critter.name}!
        </h2>
        <p role="status" aria-atomic="true" className="rounded-full bg-emerald-900 px-3 py-1 text-sm font-bold text-emerald-50 tabular-nums sm:text-base">
          {completed} of {total} words
        </p>
      </div>

      <div aria-hidden="true" className="relative mx-auto mt-1 max-w-xl pt-12 sm:mt-3 sm:pt-14">
        <div className="absolute bottom-2 h-1 rounded-full border-t-2 border-dashed border-emerald-200/65" style={{ insetInline: `${stoneSpacing / 2}%` }} />
        <div className="absolute bottom-2 h-1 rounded-full bg-amber-300 transition-[width] duration-300 motion-reduce:transition-none" style={{ left: `${stoneSpacing / 2}%`, width: `${progressWidth}%` }} />

        <div className="absolute bottom-5 z-10 -translate-x-1/2 transition-[left] duration-300 ease-out motion-reduce:transition-none" style={{ left: `${markerPosition}%` }}>
          <Mascot mood={mood} size={42} />
        </div>
        <span className={`absolute bottom-5 text-3xl leading-none sm:text-4xl ${completed === total ? '-translate-x-[135%]' : '-translate-x-1/2'}`} style={{ left: `${100 - stoneSpacing / 2}%` }}>
          {critter.emoji}
        </span>

        <ol className="relative grid items-center justify-items-center" style={{ gridTemplateColumns: `repeat(${total + 1}, minmax(0, 1fr))` }}>
          {Array.from({ length: total + 1 }, (_, step) => (
            <li key={step} className={`grid size-5 place-items-center rounded-full border-2 text-xs leading-none font-black ${
              step <= completed ? 'border-amber-100 bg-amber-300 text-emerald-950' : 'border-emerald-300 bg-emerald-950 text-white'
            }`}>
              {step === total ? '★' : step < completed ? '✓' : ''}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
