"use client";

import { MessageCircle, ArrowRight } from "lucide-react";

interface PreFooterCtaProps {
  onOpenOrderModal: (plan?: string) => void;
}

export function PreFooterCta({ onOpenOrderModal }: PreFooterCtaProps) {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923337393471";
  const whatsappNumber = rawNumber
    .replace(/[\s\-\(\)\.\+]/g, "")
    .replace(/^00/, "")
    .replace(/^0/, "92");
  const greeting = encodeURIComponent(
    "Hi FRreviews, I have a question about your NFC review stands and system."
  );
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${greeting}`;

  return (
    <div className="w-full bg-surface-container-low py-12 px-4 md:px-8 border-t border-surface-container">
      <div className="max-w-[1240px] mx-auto">
        <div className="bg-gradient-to-r from-primary-container to-primary rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 text-on-primary">
          <div className="max-w-2xl">
            <h3 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl mb-3 text-white">
              Ready to dominate your local market?
            </h3>
            <p className="text-sm sm:text-base text-on-primary-container leading-relaxed">
              Turn in-person foot traffic into verified 5-star Google reviews in seconds with
              commercial-grade NFC tap hardware.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => onOpenOrderModal("automated")}
              className="inline-flex items-center justify-center h-13 px-7 rounded-xl bg-white text-primary font-bold text-sm shadow-md hover:bg-surface-container-low transition-all duration-200 hover:-translate-y-0.5 text-center active:scale-98 cursor-pointer"
            >
              <span>Claim Hardware Stand</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 h-13 px-6 rounded-xl bg-[#25D366] text-white font-bold text-sm hover:opacity-95 transition-all text-center shadow-md active:scale-98 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>Contact via WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
