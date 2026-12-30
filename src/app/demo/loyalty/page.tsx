import { headers } from "next/headers";
import QRCode from "qrcode";
import { CustomerCard } from "@/components/demo/CustomerCard";

/** Draws the code as one SVG path, on the server. */
function QrCode({ text }: { text: string }) {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  let path = "";
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (modules.get(y, x)) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return (
    <svg
      viewBox={`0 0 ${modules.size} ${modules.size}`}
      role="img"
      aria-label="Code for staff to scan"
      shapeRendering="crispEdges"
      className="block w-full"
    >
      <path d={path} fill="#0d1b3d" />
    </svg>
  );
}

export default async function CustomerPage() {
  const host = (await headers()).get("host") ?? "frreviews.vercel.app";
  const protocol = /^(localhost|127\.|192\.168\.|10\.)/.test(host) ? "http" : "https";
  return <CustomerCard qr={<QrCode text={`${protocol}://${host}/demo/loyalty/staff`} />} />;
}
