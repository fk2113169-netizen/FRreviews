import { STAMPS_NEEDED } from "./loyalty";

function Cup({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path fill="currentColor" d="M6 12h17v8a7 7 0 0 1-7 7h-3a7 7 0 0 1-7-7Z" />
      <path fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" d="M23 14h1.5a3.5 3.5 0 0 1 0 7H23M11 8.500c-1.500-1.500 1.500-2.500 0-4.500M17 8.500c-1.500-1.500 1.500-2.500 0-4.500" />
    </svg>
  );
}

/** Ten spaces on the brand blue card. Filled ones are yellow. */
export function Stamps({ count }: { count: number }) {
  return (
    <div
      role="img"
      aria-label={`${count} of ${STAMPS_NEEDED} stamps collected`}
      className="grid grid-cols-5 gap-2.5"
    >
      {Array.from({ length: STAMPS_NEEDED }, (_, i) => (
        <span
          key={i}
          className={`flex aspect-square items-center justify-center rounded-full border-2 transition-[background-color,transform] duration-300 motion-reduce:transition-none ${
            i < count
              ? "border-sun bg-sun text-ink"
              : "scale-95 border-dashed border-[#8fb0f2] font-bold text-white"
          }`}
        >
          {i < count ? <Cup className="w-3/5" /> : i + 1}
        </span>
      ))}
    </div>
  );
}
