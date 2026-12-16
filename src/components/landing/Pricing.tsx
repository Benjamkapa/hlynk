
import { Link } from 'react-router-dom'
import { Check, ArrowDownRight } from 'lucide-react'
import { FadeUp } from './Animations'
import { motion, useReducedMotion } from 'framer-motion'

const pricingPlans = [
  {
    id: 'PLUS',
    name: 'Starter',
    tagline: 'For growing single-shop teams.',
    cardColor: '#D99A83',
    features: [
      'Up to 60 inventory items',
      'POS checkout & branded receipts',
      'Profit, expense & sales reports',
      // 'KRA eTIMS integration',
      '1 staff account'
    ]
  },
  {
    id: 'MAX',
    name: 'Business Pro',
    badge: 'Most Popular',
    tagline: 'For high-volume & multi-branch teams.',
    cardColor: '#8FA2B9',
    features: [
      'Everything in Starter',
      'Unlimited items & staff',
      'Public store & booking pages',
      'Direct bank settlements & audit logs'
    ]
  }
]

export default function Pricing() {
  const reduceMotion = useReducedMotion()

  const cardMotion = [
    {
      rotate: -5,
      y: 12,
      x: -5,
      delay: 0.15
    },
    {
      rotate: 4,
      y: -12,
      x: 5,
      delay: 0.3
    }
  ]

  return (
    <section
      id="pricing"
      className="relative isolate overflow-hidden bg-transparent py-24 md:py-32"
    >
      {/* Ambient lighting */}
      <div
        className="pointer-events-none absolute left-[10%] top-[25%] -z-10 h-72 w-72 rounded-full bg-[#D99A83]/10 blur-[100px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-[5%] right-[8%] -z-10 h-80 w-80 rounded-full bg-[#8FA2B9]/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-5xl px-6 md:px-10">

        {/* Heading */}
        <FadeUp delay={0.1}>
          <div className="mx-auto mb-20 max-w-xl text-center">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-300">
              Pricing
            </p>

            <h2 className="mb-4 font-ubuntu text-3xl font-bold tracking-tight text-white md:text-5xl">
              Plans Built for Your Business
            </h2>

            <p className="text-sm leading-7 text-white/60 md:text-base">
              Start with a{' '}
              <span className="font-semibold text-emerald-300">
                14-day free trial
              </span>
              {' '}— tailored rates for every stage.
            </p>
          </div>
        </FadeUp>

        {/* Floating cards */}
        <div className="mx-auto grid max-w-3xl grid-cols-1 items-center gap-12 px-2 sm:grid-cols-2 sm:gap-8 sm:px-5">
          {pricingPlans.map((p, i) => {
            const angle = cardMotion[i]

            return (
              <FadeUp key={p.id} delay={angle.delay}>
                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 45,
                          rotate: angle.rotate * 1.8,
                          scale: 0.94
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: reduceMotion ? 0 : [angle.y, angle.y - 9, angle.y],
                    rotate: reduceMotion ? 0 : angle.rotate,
                    x: reduceMotion ? 0 : angle.x,
                    scale: 1
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0.3 }
                      : {
                          opacity: { duration: 0.7 },
                          scale: { duration: 0.7 },
                          rotate: { duration: 0.7 },
                          x: { duration: 0.7 },
                          y: {
                            duration: 5 + i,
                            repeat: Infinity,
                            ease: 'easeInOut'
                          }
                        }
                  }
                  whileHover={
                    reduceMotion
                      ? undefined
                      : {
                          y: angle.y - 15,
                          rotate: 0,
                          scale: 1.025,
                          transition: { duration: 0.3 }
                        }
                  }
                  className="relative h-full"
                  style={{ zIndex: i === 1 ? 2 : 1 }}
                >
                  {/* Soft card shadow */}
                  <div
                    className="pointer-events-none absolute -inset-3 -z-10 rounded-xl opacity-30 blur-2xl"
                    style={{ backgroundColor: p.cardColor }}
                    aria-hidden="true"
                  />

                  <div
                    style={{ backgroundColor: p.cardColor }}
                    className="relative flex h-full min-h-[390px] flex-col overflow-hidden rounded-lg border border-white/20 p-6 shadow-[0_25px_65px_rgba(0,0,0,0.22)] md:p-7"
                  >
                    {/* Subtle light reflection */}
                    <div
                      className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full border border-white/20"
                      aria-hidden="true"
                    />

                    {p.badge && (
                      <span className="absolute right-5 top-5 rounded bg-[#14181A]/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#14181A]">
                        {p.badge}
                      </span>
                    )}

                    <div className="relative">
                      <h3 className="text-2xl font-bold tracking-tight text-[#14181A]">
                        {p.name}
                      </h3>

                      <p className="mt-2 max-w-[220px] text-xs leading-5 text-[#14181A]/70">
                        {p.tagline}
                      </p>
                    </div>

                    <div className="my-6 border-y border-[#14181A]/15 py-3">
                      <p className="text-xs font-bold uppercase tracking-[0.13em] text-[#14181A]">
                        14 days free
                      </p>
                      <p className="mt-1 text-[11px] text-[#14181A]/60">
                        No card required
                      </p>
                    </div>

                    <ul className="mb-8 flex-1 space-y-3">
                      {p.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-[13px] font-medium leading-5 text-[#14181A]/85"
                        >
                          <Check
                            size={15}
                            strokeWidth={2.5}
                            className="mt-0.5 shrink-0 text-[#14181A]/70"
                          />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    <div className="relative flex flex-col gap-2.5">
                      <Link
                        to={`/register?plan=${p.id}`}
                        className="block w-full rounded bg-[#14181A] px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-[#263039] active:scale-[0.99]"
                      >
                        Start free trial
                      </Link>

                      <a
                        href="#contact"
                        className="flex w-full items-center justify-center gap-1.5 rounded border border-[#14181A]/25 px-4 py-2.5 text-xs font-semibold text-[#14181A] transition hover:bg-[#14181A]/5"
                      >
                        Get a quote
                        <ArrowDownRight size={14} />
                      </a>
                    </div>
                  </div>
                </motion.div>
              </FadeUp>
            )
          })}
        </div>

        {/* Contact prompt */}
        <FadeUp delay={0.25}>
          <p className="mt-16 text-center text-xs text-white/55">
            Need custom pricing or enterprise setup?{' '}
            <a
              href="#contact"
              className="font-semibold text-emerald-300 underline-offset-4 transition hover:underline"
            >
              Reach out below
            </a>
            .
          </p>
        </FadeUp>

      </div>
    </section>
  )
}
