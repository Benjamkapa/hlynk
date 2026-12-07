import { Link } from 'react-router-dom'
import { Check, MessageCircle, Phone, Mail } from 'lucide-react'
import { FadeUp } from './Animations'

const pricingPlans = [
  {
    id: "PLUS",
    name: "Starter",
    tagline: "For growing businesses selling smoothly in one place.",
    cardColor: "#D98B72",
    buttonText: "Start 14-day free trial",
    features: [
      "Up to 60 items in inventory",
      "M-Pesa STK Push checkout",
      "Profit analytics & reporting",
      "1 staff account"
    ]
  },
  {
    id: "MAX",
    name: "Business Pro",
    badge: "Most Popular",
    tagline: "For hotels, rentals, high-volume & multi-branch teams.",
    cardColor: "#7C93B0",
    buttonText: "Start 14-day free trial",
    features: [
      "Everything in Starter",
      "Unlimited items & staff",
      "Public store & stay booking pages",
      "Direct bank settlements",
      "Audit logs & custom permissions"
    ]
  }
]

export default function Pricing() {
  return (
    <section id="pricing" className="py-32 bg-transparent relative overflow-hidden backdrop-blur-[2px]">
      <div className="max-w-4xl mx-auto px-6 md:px-12 relative z-10">
        <div className="text-center mb-14">
          <FadeUp delay={0.1}>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4 font-ubuntu">
              Plans Built Around Your Business
            </h2>
            <p className="text-white/65 text-lg max-w-2xl mx-auto">
              Every business runs at a different scale. Start with a <span className="text-emerald-300 font-semibold">14-day free trial</span>, or have a quick, friendly chat with our team for pricing tailored to your setup.
            </p>
          </FadeUp>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {pricingPlans.map((p, i) => (
            <FadeUp key={p.name} delay={i * 0.15}>
              <div
                style={{ backgroundColor: p.cardColor }}
                className="relative rounded-[28px] p-7 pt-9 flex flex-col h-full"
              >
                {p.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FBF7F0] text-[#14181A] px-4 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap shadow-sm">
                    {p.badge}
                  </div>
                )}

                <h3 className="text-2xl font-black text-[#14181A] mb-1.5">{p.name}</h3>
                <p className="text-[13px] font-medium text-[#14181A]/65 leading-snug mb-6">
                  {p.tagline}
                </p>

                <div className="mb-6 rounded-2xl bg-[#14181A]/10 px-4 py-3">
                  <p className="text-base font-black text-[#14181A] tracking-tight">
                    Tailored to your scale
                  </p>
                  <p className="text-[11px] font-semibold text-[#14181A]/70 mt-0.5">
                    14 days free · Flexible monthly or annual options
                  </p>
                </div>

                <ul className="space-y-2 mb-8 flex-1">
                  {p.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2.5 text-[13px] font-semibold text-[#14181A]/80">
                      <Check size={14} strokeWidth={3} className="shrink-0 text-[#14181A]/60" />
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="space-y-2.5">
                  <Link
                    to={`/register?plan=${p.id}`}
                    className="block w-full py-3.5 rounded-full text-sm font-bold text-center bg-[#14181A] text-white hover:opacity-85 transition-all active:scale-95"
                  >
                    {p.buttonText}
                  </Link>
                  <a
                    href={`https://wa.me/254750954980?text=${encodeURIComponent(`Hi hlynk team! I'd love to learn about custom pricing for the ${p.name} plan.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 w-full py-2.5 rounded-full text-xs font-bold text-[#14181A] bg-white/40 hover:bg-white/60 transition-all"
                  >
                    <MessageCircle size={14} />
                    Chat with us for a quote
                  </a>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>

        {/* Warm direct-contact bar */}
        <FadeUp delay={0.25}>
          <div className="mt-10 max-w-2xl mx-auto rounded-[24px] border border-white/15 bg-white/5 backdrop-blur-md p-6 text-center space-y-4">
            <p className="text-white text-sm font-semibold">
              Need a custom setup for multiple branches, high volume, or special workflows? Let&apos;s talk — no pressure, just a friendly conversation.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://wa.me/254750954980?text=Hi%20hlynk%20team!%20I%27d%20like%20to%20discuss%20a%20tailored%20plan%20for%20my%20business."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-2.5 text-xs font-bold text-emerald-950 hover:bg-emerald-300 transition"
              >
                <MessageCircle size={14} /> WhatsApp 0750 954 980
              </a>
              <a
                href="tel:+254790590653"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition"
              >
                <Phone size={14} /> Call 0790 590 653
              </a>
              <a
                href="mailto:info@hlynk.co.ke?subject=hlynk%20Tailored%20Plan%20Inquiry"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition"
              >
                <Mail size={14} /> info@hlynk.co.ke
              </a>
            </div>
            <p className="text-white/55 text-xs">
              You still get 14 full days free in the live environment — zero card required.
            </p>
          </div>
        </FadeUp>
      </div>
    </section>
  )
}
