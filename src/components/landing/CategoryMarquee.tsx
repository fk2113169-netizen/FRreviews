export function CategoryMarquee() {
  const categories = [
    { emoji: "🏥", name: "Medical & Dental Clinics" },
    { emoji: "☕", name: "Chai Spots & Specialty Cafes" },
    { emoji: "💇", name: "Salons, Spas & Aesthetics" },
    { emoji: "🚗", name: "Auto Care & Detailing Centers" },
    { emoji: "🏡", name: "Boutique Real Estate Agencies" },
    { emoji: "⚖️", name: "Legal & Corporate Consultants" },
    { emoji: "🏋️", name: "Fitness Clubs & Gyms" },
    { emoji: "🐾", name: "Veterinary Clinics & Pet Care" },
  ];

  return (
    <section className="w-full bg-surface-container-low py-7 border-y border-surface-container overflow-hidden">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 mb-4 text-center">
        <p className="text-[11px] font-bold text-outline uppercase tracking-widest font-mono">
          TRUSTED BY 3,400+ BRICK-AND-MORTAR OPERATORS ACROSS ISLAMABAD, LAHORE &amp; KARACHI
        </p>
      </div>

      <div className="relative w-full overflow-hidden flex items-center">
        {/* Infinite CSS Marquee with duplicate list for continuous loop */}
        <div className="animate-marquee gap-4 py-1 flex items-center">
          {[...categories, ...categories, ...categories].map((cat, idx) => (
            <div
              key={idx}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-lowest text-on-surface shadow-xs border border-outline-variant/30 text-xs sm:text-sm font-semibold shrink-0 select-none hover:border-primary-container/40 transition-colors"
            >
              <span className="text-base">{cat.emoji}</span>
              <span>{cat.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
