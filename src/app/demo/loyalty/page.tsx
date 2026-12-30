import { CustomerCard } from "@/components/demo/CustomerCard";
import { QrImage } from "@/components/loyalty/QrImage";
import { siteOrigin } from "@/lib/origin";
import { makeQr } from "@/lib/qr";

export default async function CustomerPage() {
  const qr = makeQr(`${await siteOrigin()}/demo/loyalty/staff`);
  return <CustomerCard qr={<QrImage qr={qr} label="Code for staff to scan" />} />;
}
