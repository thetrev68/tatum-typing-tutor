const KEYS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
];

export const Keyboard = ({ targetKey, onKeyPress, displayUpperCase }) => {
  return (
    <div className="flex flex-col gap-1.5 select-none sm:gap-2">
      {KEYS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-0.75 sm:gap-2">
          {row.map((char) => {
            const isTarget = char === targetKey;
            const displayedChar = displayUpperCase ? char.toUpperCase() : char;

            return (
              <button
                key={char}
                type="button"
                onClick={() => onKeyPress({ key: char })}
                aria-description={isTarget ? 'Next letter hint' : undefined}
                className={`
                  w-10 min-w-0 h-10 sm:w-12 sm:h-11 md:w-14 md:h-12 flex items-center justify-center
                  rounded-lg text-lg sm:text-xl font-bold shadow-sm transition-colors
                  cursor-pointer active:scale-95
                  ${isTarget
                    ? 'bg-amber-200 text-amber-950 border-b-4 border-amber-500'
                    : 'bg-white text-emerald-950 border-b-4 border-emerald-200 hover:bg-emerald-100'
                  }
                `}
              >
                {displayedChar}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
