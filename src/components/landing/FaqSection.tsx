"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "Do customers need to download any application?",
      a: "No! That is the core breakthrough of FRreviews. Customers do not need an app or camera scanner. NFC is baked directly into the operating system of 99.8% of modern phones. A single tap automatically pops open their default browser with the review link.",
    },
    {
      q: "Does it work on both iPhone and Android devices?",
      a: "Yes. All iPhones released since 2018 (iPhone XR, XS, 11 through 16) and virtually all modern Android devices have background NFC tag reading enabled by default. Tapping the stand triggers an instantaneous browser prompt.",
    },
    {
      q: "Can I change my Google review link if we relocate or rebrand?",
      a: "Absolutely. Every card and acrylic stand connects through dynamic cloud redirection. You can modify your destination URL, trigger internal gating, or switch platforms anytime via our priority WhatsApp support without replacing any physical hardware.",
    },
    {
      q: "Is the Smart Review Gating compliant with Google's policies?",
      a: "Our smart feedback system is designed to provide direct customer care resolution. We offer multiple compliant routing modes, including frictionless open access with a prominent private feedback alternative for customers who experienced issues during their visit.",
    },
  ];

  return (
    <section className="w-full bg-surface-container-low py-16 md:py-24 border-t border-surface-container" id="faq">
      <div className="max-w-[800px] mx-auto px-4 md:px-8">
        <div className="text-center mb-12">
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-on-surface mb-3">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant">
            Everything you need to know about NFC tap technology and review routing.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-surface-container-lowest rounded-2xl p-5 sm:p-6 shadow-xs border border-surface-container transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="w-full flex items-center justify-between text-left font-heading font-bold text-base sm:text-lg text-on-surface cursor-pointer select-none"
                >
                  <span className="pr-4">{faq.q}</span>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="shrink-0 text-outline"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </motion.div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
