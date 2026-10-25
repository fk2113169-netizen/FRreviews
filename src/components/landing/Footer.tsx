import Link from "next/link";
import {
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
  Lock,
  Award,
  MessageCircle,
} from "lucide-react";

export function Footer() {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "923337393471";
  const whatsappNumber = rawNumber
    .replace(/[\s\-\(\)\.\+]/g, "")
    .replace(/^00/, "")
    .replace(/^0/, "92");
  const whatsappGreeting = encodeURIComponent(
    "Hi FRreviews, I have a question about your NFC review stands and system."
  );
  const whatsappUrl = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${whatsappGreeting}`;

  return (
    <footer className="w-full bg-inverse-surface text-inverse-on-surface">
      <div className="max-w-[1240px] mx-auto px-4 md:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-16">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary-container text-on-primary flex items-center justify-center font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="font-heading font-extrabold text-xl text-white tracking-tight">
                FR<span className="text-primary-fixed">reviews</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-outline-variant leading-relaxed">
              The high-velocity NFC tap-to-review infrastructure designed for clinics, salons,
              auto centers, and hospitality venues across Pakistan.
            </p>
            <div className="pt-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 font-mono text-[10px] font-bold text-secondary-fixed">
                <ShieldCheck className="w-3.5 h-3.5" />
                NFC 215 CERTIFIED HARDWARE
              </div>
            </div>
          </div>

          {/* Col 2: Product Navigation */}
          <div>
            <div className="font-mono text-xs text-outline-variant font-bold uppercase tracking-wider mb-4">
              Product Navigation
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm text-inverse-on-surface">
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Smart Gating Features
                </a>
              </li>
              <li>
                <a href="#pricing-tiers" className="hover:text-white transition-colors">
                  Hardware &amp; Plans
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ &amp; Hardware Compatibility
                </a>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">
                  Merchant Command Center
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Support & Contact */}
          <div>
            <div className="font-mono text-xs text-outline-variant font-bold uppercase tracking-wider mb-4">
              Support &amp; Contact
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-outline-variant">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-primary-fixed shrink-0" />
                <a href="mailto:farazahm54@gamil.com" className="hover:text-white transition-colors">
                  farazahm54@gamil.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  03337393471 (WhatsApp)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-primary-fixed shrink-0" />
                <span>Islamabad, Pakistan</span>
              </li>
              <li className="pt-2">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#25D366] text-white font-bold text-xs hover:bg-[#20ba59] transition-all shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5 fill-white" />
                  <span>Contact via WhatsApp</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Security */}
          <div>
            <div className="font-mono text-xs text-outline-variant font-bold uppercase tracking-wider mb-4">
              Trust &amp; Security
            </div>
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 text-secondary-fixed">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="font-semibold">Google Review Compliant</span>
              </div>
              <div className="flex items-center gap-2 text-secondary-fixed">
                <Lock className="w-4 h-4 shrink-0" />
                <span className="font-semibold">Encrypted Tap Redirection</span>
              </div>
              <div className="flex items-center gap-2 text-secondary-fixed">
                <Award className="w-4 h-4 shrink-0" />
                <span className="font-semibold">4.9/5 Average Merchant Rating</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-outline-variant">
          <p>© {new Date().getFullYear()} FRreviews Technologies Pakistan. Precision review infrastructure. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#how-it-works" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              Terms of Service
            </a>
            <a href="#pricing-tiers" className="hover:text-white transition-colors">
              Hardware Warranty
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
