
import {
  BedDouble,
  CarFront,
  Droplets,
  ShoppingCart,
  Scissors,
  Wrench,
} from 'lucide-react'

import { motion, useReducedMotion } from 'framer-motion'
import { ScrollFade } from '../../components/shared/ScrollFade'

const categories = [
  {
    label: 'BnBs & Apartments',
    heading: 'Make every stay easier to manage.',
    description:
      'Keep track of rooms, guest bookings and payments in one place. Know what is available without chasing information.',
    image: '/assets/business/bnbs.jpg',
    icon: BedDouble,
    features: [
      'Room Calendar',
      'Guest Payments & Balances',
      'Airbnb & Direct Bookings',
      'Room Cleaning Status',
    ],
    onboarding: [
      'Sign in with Google',
      'Add your rooms or units',
      'Record your first guest booking',
    ],
    integration:
      'Hlynk immediately updates room availability and calculates guest balances.',
  },
  {
    label: 'Car Rentals & Fleet',
    heading: 'Know where every vehicle stands.',
    description:
      'Keep your fleet organised, track rental periods and monitor payments. See which vehicles are available and which are due back.',
    image: '/assets/business/car-rentals.jpg',
    icon: CarFront,
    features: [
      'Car Availability Tracker',
      'Daily Rent Calculator',
      'Maintenance Expense Logs',
      'Simple Deposit Records',
    ],
    onboarding: [
      'Sign in with Google',
      'Add your vehicle fleet',
      'Record a rental trip',
    ],
    integration:
      'Rentals are automatically linked to your profit reports, including repair costs.',
  },
  {
    label: 'Car Wash & Detailing',
    heading: 'Keep every wash and payment accounted for.',
    description:
      'Record completed jobs, manage wash packages and follow staff performance. Know what your business earns every day.',
    image: '/assets/business/car-wash.jpg',
    icon: Droplets,
    features: [
      'Wash Style Packages',
      'Employee Job Assignment',
      'Water & Soap Stock Count',
      'Fast Customer Receipts',
    ],
    onboarding: [
      'Sign in with Google',
      'Enter your wash package prices',
      'Record your first car wash',
    ],
    integration:
      'Calculates employee commissions and updates wash sales in real-time.',
  },
  {
    label: 'Retail & Mini Marts',
    heading: 'Stay on top of your sales and stock.',
    description:
      'Record sales, monitor inventory and keep an eye on expenses. Know what is selling and how much your shop is making.',
    image: '/assets/business/retail.jpg',
    icon: ShoppingCart,
    features: [
      'Fast POS Checkout',
      'Low Stock Text Alerts',
      'Supplier Payments',
      'Instant Profit Summary',
    ],
    onboarding: [
      'Sign in with Google',
      'Enter your items and prices',
      'Record your first sale',
    ],
    integration:
      'Deducts stock automatically from inventory with every cash or M-Pesa sale.',
  },
  {
    label: 'Salons & Barbers',
    heading: 'Manage your services and staff with ease.',
    description:
      'Keep service records, track product sales and manage staff commissions. Spend less time working out the numbers.',
    image: '/assets/business/salons.jpg',
    icon: Scissors,
    features: [
      'Staff Commission Tracker',
      'Daily Service Logs',
      'Hair Product Inventory',
      'Client Visit History',
    ],
    onboarding: [
      'Sign in with Google',
      'Enter your service packages',
      'Record daily client visits',
    ],
    integration:
      'Makes daily payouts to barbers and beauticians transparent and fast.',
  },
  {
    label: 'Garages & Mechanics',
    heading: 'Keep every job and repair on record.',
    description:
      'Organise job cards, monitor spare parts and keep vehicle service histories. Know what each job costs and earns.',
    image: '/assets/business/garages.jpg',
    icon: Wrench,
    features: [
      'Digital Job Cards',
      'Spare Parts Count',
      'Vehicle Service History',
      "Mechanics' Commission Logs",
    ],
    onboarding: [
      'Sign in with Google',
      'Enter your garage details',
      'Create your first job card',
    ],
    integration:
      'Never forget previous repair history for any vehicle serviced in your garage.',
  },
]

/* Individual image silhouettes */
const imageShapes = [
  'rounded-full',
  'rounded-t-[50%] rounded-b-[12px]',
  'rounded-tl-[12px] rounded-tr-[64px] rounded-br-[12px] rounded-bl-[64px]',
  'rounded-[18px]',
  'rounded-[45%_12%_45%_12%]',
  '[clip-path:polygon(0_0,88%_0,100%_14%,100%_100%,12%_100%,0_86%)]',
]

/* Independent angles and floating rhythms */
const imageMotion = [
  { rotate: -5, y: 5, x: -3, duration: 6.5 },
  { rotate: 4, y: -7, x: 3, duration: 7.2 },
  { rotate: -3.5, y: -4, x: -2, duration: 6.8 },
  { rotate: 4.5, y: 6, x: 3, duration: 7.5 },
  { rotate: -4, y: -6, x: -3, duration: 7 },
  { rotate: 3.5, y: 5, x: 2, duration: 6.6 },
]

export default function WhoUses({
  onSelectCategory,
}: {
  onSelectCategory: (cat: any) => void
}) {
  const reduceMotion = useReducedMotion()

  return (
    <section
      id="who"
      className="relative overflow-hidden bg-[#EDF3EF] py-20 text-[#172D27] md:py-28"
    >
      {/* Subtle ambient colour */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-emerald-200/20 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-[#D99A83]/10 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-10 lg:px-12">

        {/* Introduction */}
        <ScrollFade className="mb-20 max-w-2xl md:mb-28">
          <span className="mb-4 block text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            Made for the way you work
          </span>

          <h2 className="font-ubuntu text-3xl font-bold leading-tight tracking-tight text-[#17372C] sm:text-4xl md:text-5xl">
            One place to manage{' '}
            <span className="text-emerald-700">
              your business.
            </span>
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
            Whatever you run, Hlynk helps you keep track of the important
            things and stay in control of your day-to-day operations.
          </p>
        </ScrollFade>

        {/* Categories */}
        <div className="space-y-28 md:space-y-36">
          {categories.map((category, index) => {
            const Icon = category.icon
            const reversed = index % 2 !== 0
            const tilt = imageMotion[index]

            return (
              <article
                key={category.label}
                className="grid items-center gap-12 md:grid-cols-2 md:gap-14 lg:gap-20"
              >
                {/* Floating image */}
                <ScrollFade
                  className={`w-full ${
                    reversed ? 'md:order-2' : 'md:order-1'
                  }`}
                >
                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 35,
                            rotate: tilt.rotate * 1.5,
                            scale: 0.94,
                          }
                    }
                    whileInView={{
                      opacity: 1,
                      y: tilt.y,
                      rotate: reduceMotion ? 0 : tilt.rotate,
                      scale: 1,
                    }}
                    viewport={{ once: true, amount: 0.25 }}
                    animate={
                      reduceMotion
                        ? undefined
                        : {
                            y: [tilt.y, tilt.y - 10, tilt.y],
                            x: [tilt.x, -tilt.x, tilt.x],
                          }
                    }
                    transition={{
                      opacity: { duration: 0.7 },
                      scale: { duration: 0.7 },
                      rotate: { duration: 0.7 },
                      y: {
                        duration: tilt.duration,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                      x: {
                        duration: tilt.duration + 1,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      },
                    }}
                    whileHover={
                      reduceMotion
                        ? undefined
                        : {
                            rotate: 0,
                            scale: 1.035,
                            y: tilt.y - 12,
                            transition: { duration: 0.35 },
                          }
                    }
                    className="relative mx-auto w-full max-w-[470px]"
                    style={{ transformOrigin: 'center center' }}
                  >
                    {/* Offset silhouette / depth */}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 translate-x-4 translate-y-5 scale-[0.97] bg-[#C6D8CC] opacity-70 ${imageShapes[index]}`}
                    />

                    {/* Soft ambient shadow */}
                    <div
                      aria-hidden="true"
                      className={`absolute -inset-5 -z-10 bg-emerald-900/10 blur-2xl ${imageShapes[index]}`}
                    />

                    <button
                      type="button"
                      onClick={() => onSelectCategory(category)}
                      aria-label={`Explore ${category.label}`}
                      className={`group relative block aspect-[1.12/1] w-full cursor-pointer overflow-hidden bg-[#DDEBE4] text-left shadow-[0_24px_55px_rgba(23,55,44,0.15)] ring-1 ring-[#17372C]/10 ${imageShapes[index]}`}
                    >
                      <img
                        src={category.image}
                        alt={category.label}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-110"
                      />

                      {/* Gentle image shading */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10271E]/20 via-transparent to-white/10 opacity-70"
                      />

                      {/* Small visual accent */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-5 left-5 h-10 w-10 rounded-full border border-white/50 bg-white/10 backdrop-blur-sm"
                      />
                    </button>
                  </motion.div>
                </ScrollFade>

                {/* Category information */}
                <ScrollFade
                  className={`mx-auto w-full max-w-[500px] ${
                    reversed ? 'md:order-1' : 'md:order-2'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    aria-label={`Explore ${category.label}`}
                    className="group block w-full text-left"
                  >
                    <div className="mb-5 flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-700/10">
                        <Icon
                          size={20}
                          strokeWidth={1.8}
                          className="shrink-0 text-emerald-700"
                        />
                      </span>

                      <span className="text-sm font-semibold text-emerald-800">
                        {category.label}
                      </span>
                    </div>

                    <h3 className="font-ubuntu text-2xl font-bold leading-tight tracking-tight text-[#17372C] transition-colors duration-200 group-hover:text-emerald-700 sm:text-3xl lg:text-[38px]">
                      {category.heading}
                    </h3>

                    <p className="mt-5 max-w-md text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
                      {category.description}
                    </p>

                    <span className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-emerald-800 transition-all duration-300 group-hover:gap-3">
                      Explore this category
                      <span aria-hidden="true">↗</span>
                    </span>
                  </button>
                </ScrollFade>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
