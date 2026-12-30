import type { Qr } from "@/lib/qr";

export function QrImage({ qr, label }: { qr: Qr; label: string }) {
  return (
    <svg
      viewBox={`0 0 ${qr.size} ${qr.size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="block w-full"
    >
      <path d={qr.path} fill="#0d1b3d" />
    </svg>
  );
}
