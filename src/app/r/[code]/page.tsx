import { Metadata } from "next";
import { store } from "@/lib/store";
import { StarSelector } from "@/components/smart-shield/StarSelector";
import { ShieldCheck } from "lucide-react";
import Link from "next/link";

interface PageProps {
  params: Promise<{ code: string }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { code } = await props.params;
  const request = await store.getReviewRequestByCode(code);
  const workspace = request
    ? await store.getWorkspaceById(request.workspace_id)
    : (await store.getWorkspaces())[0];

  return {
    title: `Share Your Experience | ${workspace?.name || "Verified Customer Feedback"}`,
    description: "Provide quick verified review feedback in under 10 seconds with zero friction.",
  };
}

export default async function SmartShieldPage(props: PageProps) {
  const { code } = await props.params;
  const request = await store.getReviewRequestByCode(code);
  const workspace = request
    ? await store.getWorkspaceById(request.workspace_id)
    : (await store.getWorkspaces())[0];

  const businessName =
    code === "demo" || !workspace
      ? "FRreviews Verified Merchant"
      : workspace.name;
  const customerName = request?.customer_name || "";
  const customerContact = request?.customer_contact || "";
  const googleReviewUrl =
    workspace?.google_review_url ||
    "https://search.google.com/local/writereview?placeid=ChIJN1t_tDeuEmsRUsoyG83frY4";

  return (
    <main className="min-h-screen bg-surface flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative selection:bg-primary-container selection:text-white">
      {/* Subtle background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/5 blur-[120px] pointer-events-none rounded-full"></div>

      {/* Top Header */}
      <div className="w-full max-w-xl sm:max-w-2xl mx-auto flex items-center justify-between py-3 border-b border-surface-container mb-6">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="h-8 w-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <span className="font-heading font-bold text-sm text-on-surface group-hover:text-primary-container transition-colors">
            {businessName}
          </span>
        </Link>
        <div className="text-[10px] font-mono font-bold text-secondary px-2.5 py-1 rounded-full bg-secondary-container/40 border border-secondary-container">
          NFC TAP VERIFIED
        </div>
      </div>

      {/* Center Interactive Router Component */}
      <div className="my-auto py-6">
        <StarSelector
          businessName={businessName}
          customerName={customerName}
          customerContact={customerContact}
          shortCode={code}
          googleReviewUrl={googleReviewUrl}
        />
      </div>

      {/* Bottom Footer */}
      <footer className="w-full max-w-lg mx-auto pt-6 border-t border-surface-container text-center text-xs text-outline">
        <div>
          Powered by <strong className="text-on-surface">FRreviews</strong> Smart Shield™ Protocol
        </div>
        <div className="text-[11px] text-outline mt-1 font-mono">
          Zero-Spam Guarantee • Direct to Management
        </div>
      </footer>
    </main>
  );
}
