export const WordDisplay = ({ word, cursor, isShake }) => {
  return (
    <div>
      <span className="sr-only">Word: {word}</span>
      <div aria-hidden="true" className="flex justify-center gap-0.5 font-mono text-[clamp(2rem,10vw,5rem)] leading-tight font-bold sm:gap-1">
        {word.split('').map((char, index) => {
          const isTyped = index < cursor;
          const isCurrent = index === cursor;
          const currentStyle = isShake
            ? 'border-rose-600 bg-rose-100 text-rose-900 motion-safe:animate-pulse'
            : 'border-emerald-600 bg-emerald-100 text-emerald-950';

          return (
            <span
              key={index}
              className={`rounded-t-md border-b-4 px-0.5 transition-colors sm:px-1 ${
                isCurrent ? currentStyle : `border-transparent ${isTyped ? 'text-emerald-700' : 'text-slate-600'}`
              }`}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
};
