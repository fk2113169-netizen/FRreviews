"use client";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const key =
  "min-h-15 cursor-pointer rounded-xl bg-mist text-2xl font-bold hover:bg-sky active:bg-sky focus-visible:outline-3 focus-visible:outline-ink disabled:cursor-default disabled:opacity-40";

/** Four dots, a line for messages, and number buttons. */
export function Keypad({
  pin,
  onChange,
  disabled,
  message,
  isError,
}: {
  pin: string;
  onChange: (pin: string) => void;
  disabled: boolean;
  message: string;
  isError: boolean;
}) {
  const press = (digit: string) => onChange((pin + digit).slice(0, 4));
  return (
    <>
      <div role="img" aria-label={`${pin.length} of 4 numbers entered`} className="my-5 flex justify-center gap-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`size-4 rounded-full border-2 border-ink ${i < pin.length ? "bg-ink" : ""}`} />
        ))}
      </div>
      <p
        aria-live="polite"
        className={`mb-4 min-h-6 text-center ${isError ? "font-bold text-[#8f1010]" : "text-ink-soft"}`}
      >
        {message}
      </p>
      <div className="grid grid-cols-3 gap-2.5">
        {DIGITS.map((digit) => (
          <button key={digit} type="button" disabled={disabled} onClick={() => press(digit)} className={key}>
            {digit}
          </button>
        ))}
        <span />
        <button type="button" disabled={disabled} onClick={() => press("0")} className={key}>
          0
        </button>
        <button
          type="button"
          disabled={disabled || !pin}
          onClick={() => onChange(pin.slice(0, -1))}
          className={`${key} text-lg!`}
        >
          Delete
        </button>
      </div>
    </>
  );
}
