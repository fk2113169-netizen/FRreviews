import { LogoSymbol } from "@/components/Logo";

export function CardsPicture() {
  return (
<svg viewBox="0 0 320 170" aria-hidden="true" className="h-[170px] w-full"><g transform="rotate(-9 160 90)"><rect x="66" y="30" width="180" height="112" rx="14" fill="#0d1b3d" /></g><g transform="rotate(5 160 90)"><rect x="82" y="34" width="180" height="112" rx="14" fill="#1d4ed8" /><text x="100" y="66" fontSize="17" fontWeight="700" fill="#ffffff">Review us</text><LogoSymbol onDark x="188" y="78" width="60" height="56" /></g></svg>
  );
}

export function StandsPicture() {
  return (
<svg viewBox="0 0 320 170" aria-hidden="true" className="h-[170px] w-full"><path d="M44 150h112l10 14H34zM166 150h112l10 14H156z" fill="#d99f0c" /><rect x="50" y="8" width="100" height="144" rx="10" fill="#ffffff" /><rect x="172" y="8" width="100" height="144" rx="10" fill="#ffffff" /><circle cx="100" cy="72" r="29" fill="#1d4ed8" /><circle cx="222" cy="72" r="29" fill="#1d4ed8" /><g fill="none" stroke="#ffffff" strokeWidth="4" strokeLinecap="round"><path d="M91 65q4 7 0 14M99 60q7 12 0 24M107 55q11 17 0 34M213 65q4 7 0 14M221 60q7 12 0 24M229 55q11 17 0 34" /></g><path d="M72 28h56M194 28h56M80 120h40M202 120h40" stroke="#0d1b3d" strokeWidth="6" strokeLinecap="round" /></svg>
  );
}

/** A review with the shop's reply under it. */
export function ReplyPicture() {
  return (
    <svg viewBox="0 0 320 170" aria-hidden="true" className="h-[170px] w-full">
      <path d="M36 10h184a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14H60l-24 16z" fill="#ffffff" />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} transform={`translate(${62 + i * 23} 36)`} d="M0 -9 L2.6 -3.2 L9 -2.8 L4.2 1.5 L5.5 7.6 L0 4.4 L-5.5 7.6 L-4.2 1.5 L-9 -2.8 L-2.6 -3.2 Z" fill={i < 3 ? "#ffc933" : "#c8d3ea"} />
      ))}
      <path d="M54 62h140" stroke="#0d1b3d" strokeWidth="6" strokeLinecap="round" />
      <path d="M116 100h154a14 14 0 0 1 14 14v52l-22-14H116a14 14 0 0 1-14-14v-24a14 14 0 0 1 14-14z" fill="#ffc933" />
      <path d="M122 118h140M122 135h92" stroke="#0d1b3d" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
