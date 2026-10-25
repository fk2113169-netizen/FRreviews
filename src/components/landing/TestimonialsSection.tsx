import { Star } from "lucide-react";

export function TestimonialsSection() {
  const testimonials = [
    {
      stars: 5,
      badge: "#1 Map Rank",
      quote:
        "+142 Google reviews in our first 60 days. We went from rank #4 to rank #1 on Google Maps in Islamabad. Patients tap right at the checkout counter.",
      metric: "+142 Reviews • 4.9 Rating",
      avatarText: "AK",
      authorName: "Dr. Ayesha Khan",
      authorRole: "Aesthetic Dental Studio, F-7 Islamabad",
    },
    {
      stars: 5,
      badge: "3.8x Velocity",
      quote:
        "Customers tap their phone while waiting for their cold brew or latte. Zero friction, zero awkward asking. 18 to 22 verified 5-star reviews every weekend.",
      metric: "+280 Reviews • 5.0 Rating",
      avatarText: "HM",
      authorName: "Hamza Malik",
      authorRole: "Artisan Roast Cafe, F-7 Markaz",
    },
    {
      stars: 5,
      badge: "Shield Active",
      quote:
        "The WhatsApp review filter saved us from two unfair 1-star ratings and turned walk-ins into repeat clients. The instant WhatsApp ping gives complete control.",
      metric: "+195 Reviews • 4.9 Rating",
      avatarText: "ZT",
      authorName: "Zainab Tariq",
      authorRole: "Luxe Hair Studio & Spa, Gulberg Lahore",
    },
    {
      stars: 5,
      badge: "Top Auto Studio",
      quote:
        "Car detailing clients tap right when receiving their keys. Our Google Maps listing now dominates DHA Phase 5 Karachi for ceramic coating searches.",
      metric: "+310 Reviews • 5.0 Rating",
      avatarText: "BA",
      authorName: "Bilal Ahmed",
      authorRole: "Apex Auto Detailing, DHA Phase 5 Karachi",
    },
  ];

  return (
    <section className="w-full bg-surface-container-low py-16 md:py-24 border-t border-surface-container" id="testimonials">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <span className="font-mono text-xs font-bold text-secondary uppercase tracking-wider mb-2 block">
            Verified Results
          </span>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl md:text-4xl text-on-surface mb-4">
            Real Local Businesses Dominating Google Maps
          </h2>
          <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
            See how physical tap points transformed review velocity across dental clinics, cafes,
            and personal care studios.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="bg-surface-container-lowest rounded-2xl p-6 shadow-xs border border-surface-container flex flex-col justify-between hover:shadow-md transition-all"
            >
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex text-amber-400">
                    {[...Array(t.stars)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="font-mono text-[10px] bg-secondary-container/40 text-on-secondary-container px-2 py-0.5 rounded font-bold">
                    {t.badge}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-on-surface leading-relaxed mb-4">
                  &quot;{t.quote}&quot;
                </p>
                <div className="inline-block px-2.5 py-1 rounded-md bg-surface-container-low text-secondary font-mono text-[11px] font-bold">
                  {t.metric}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-surface-container">
                <div className="w-9 h-9 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-xs shrink-0 font-mono">
                  {t.avatarText}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs sm:text-sm font-bold text-on-surface">
                    {t.authorName}
                  </span>
                  <span className="text-[11px] text-on-surface-variant leading-tight">
                    {t.authorRole}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
