import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { findStand } from "@/lib/stand";
import { Logo } from "@/components/Logo";
import { ReviewChoice } from "@/components/tap/ReviewChoice";

interface PageProps {
  params: Promise<{ code: string }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { code } = await props.params;
  const stand = await findStand(code);
  if (!stand) return { title: "Stand not set up | FRreviews" };
  if (stand.stand?.kind === "loyalty") return { title: `Stamp card | ${stand.businessName}` };

  return {
    title: `How was your visit? | ${stand.businessName}`,
    description: "Leave a Google review or send the owner a private message.",
  };
}

export default async function TapPage(props: PageProps) {
  const { code } = await props.params;
  const stand = await findStand(code);
  if (!stand) notFound();
  // Stamp cards and reviews are kept apart: Google bans rewards for reviews.
  if (stand.stand?.kind === "loyalty") redirect(`/card/${stand.stand.code}`);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-between gap-10 px-6 py-8 text-[17px]">
      <p className="text-xl font-extrabold">{stand.businessName}</p>
      <ReviewChoice
        businessName={stand.businessName}
        customerName={stand.request?.customer_name ?? ""}
        customerContact={stand.request?.customer_contact ?? ""}
        shortCode={code}
        googleReviewUrl={stand.googleReviewUrl}
      />
      <p className="text-[15px] text-ink-soft">
        {!stand.workspace && "This is a demo, so messages aren’t saved. "}
        <span className="mt-2 flex items-center gap-2">
          Review stand by
          <Link href="/" className="text-ink">
            <Logo size="small" />
          </Link>
        </span>
      </p>
    </main>
  );
}
