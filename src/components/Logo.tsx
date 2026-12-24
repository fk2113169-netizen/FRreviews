import type { SVGProps } from "react";

interface LogoProps {
  /** Use on blue or navy backgrounds. */
  onDark?: boolean;
  size?: "regular" | "small";
}

/** The FRreviews symbol: an F sending out tap waves that form the R. */
export function LogoSymbol({
  onDark = false,
  ...svg
}: { onDark?: boolean } & SVGProps<SVGSVGElement>) {
  const main = onDark ? "#ffffff" : "#1d4ed8";
  const waves = onDark ? "#ffc933" : "#f5b000";
  return (
    <svg viewBox="4 6 94 88" aria-hidden="true" {...svg}>
      <path fill={main} d="M4 6H52V28H27V41H48V62H27V94H4Z" />
      <g fill="none" stroke={waves} strokeWidth="6">
        {[6.5, 15.75, 25].map((r) => (
          <path key={r} d={`M57 ${34 - r}A${r} ${r} 0 0 1 57 ${34 + r}`} />
        ))}
      </g>
      <path fill={main} d="M57 66A43 28 0 0 1 98 94H75A24 28 0 0 0 57 66Z" />
    </svg>
  );
}

/** Symbol and name. The name takes the surrounding text colour. */
export function Logo({ onDark = false, size = "regular" }: LogoProps) {
  const small = size === "small";
  return (
    <span
      className={`inline-flex items-center font-extrabold leading-none tracking-[-0.02em] ${
        small ? "gap-1.5 text-lg" : "gap-2.5 text-[27px]"
      }`}
    >
      <LogoSymbol onDark={onDark} className={small ? "h-6 w-auto" : "h-9 w-auto"} />
      FRreviews
    </span>
  );
}
