import { useState, useEffect } from "react";
import {
  Calendar,
  CreditCard,
  CheckCircle2,
  Zap,
  AlertTriangle,
  Phone,
  Star,
  RefreshCcw,
  Shield,
  Smartphone,
  Eye,
  Download,
  Info,
  Users,
  Check,
  TrendingUp,
  MessageCircle,
  Mail,
} from "lucide-react";
import InlineLoader, {
  ButtonLoader,
} from "../../components/shared/InlineLoader";
import { subscriptionsApi } from "../../lib/api/providers";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getErrorMessage } from "../../lib/utils/error";
import { useAuth } from "../../lib/auth/AuthContext";
import Pagination from "../../components/shared/Pagination";
import { Filter } from "lucide-react";

const formatPlanLabel = (plan?: string) => {
  const code = String(plan || "").toUpperCase();
  if (code === "MAX") return "Business Pro";
  if (code === "PLUS" || code === "LITE") return "Starter";
  if (code === "TRIAL") return "Free Trial";
  return code || "Starter";
};

const getCycleMeta = (billingCycle: string, monthlyRate?: number | null) => {
  const months = Math.max(1, parseInt(billingCycle, 10) || 1);
  const days = months === 6 ? 180 : months === 12 ? 365 : months * 30;
  const discountMultiplier = months === 6 ? 0.95 : months === 12 ? 0.9 : 1;
  const totalAmount =
    monthlyRate && monthlyRate > 0
      ? Math.round(Number(monthlyRate) * months * discountMultiplier)
      : null;
  const label =
    months === 1
      ? "Monthly (30 days)"
      : months === 6
        ? "Half year (180 days)"
        : "Full year (365 days)";
  return { months, days, totalAmount, label };
};

const PLANS = [
  {
    id: "PLUS",
    name: "Starter",
    price: 4450,
    desc: "For growing businesses needing inventory management, sales recording, automated M-Pesa payments, and basic team delegation.",
    color: "teal",
    features: [
      "Manage up to 60 items",
      "Record Sales & Expenses",
      "M-Pesa STK Push Automation",
      "Profit Analytics & Reports",
      "Customer Tracking",
      // "KRA eTIMS Integration",
      "1 Staff Account",
      "Priority Support",
    ],
    notIncluded: [
      "Public Store / Shop Page (/store, /shop)",
      "Public Stay Booking (/stay/:slug)",
      "KCB Buni Direct Settlement",
      "Unlimited Staff Accounts",
      // "Staff Audit Logs & Activity Tracking",
      "Custom Roles & Permissions",
      "Custom Brand Logo & Sidebar Icon",
    ],
  },
  {
    id: "MAX",
    name: "Business Pro",
    price: 8200,
    desc: "For larger businesses, hotels, BnBs, and teams requiring public store/shop pages, public stay booking, full audit logs, and direct bank settlements.",
    color: "purple",
    features: [
      "Everything in Starter Plan",
      "Unlimited Inventory Items",
      "Public Store / Shop Page (/store, /shop)",
      "Public Stay Booking (/stay/:slug)",
      "Custom Brand Logo & Sidebar Icon",
      "KCB Buni Settlement Gateway",
      "Unlimited Staff Accounts",
      "Staff Audit Logs & Activity Tracking",
      "Custom Roles & Permissions",
      "Dedicated Manager Support",
    ],
    notIncluded: [],
  },
];

const FEATURE_COMPARISON = [
  {
    name: "Inventory Management (Items)",
    starter: "Up to 60",
    pro: "Unlimited",
  },
  { name: "Staff Accounts", starter: "1 Account", pro: "Unlimited" },
  { name: "POS Sales & Expense Recording", starter: true, pro: true },
  { name: "M-Pesa STK Push Automation", starter: true, pro: true },
  { name: "Profit Analytics & Reports", starter: true, pro: true },
  // { name: "KRA eTIMS Integration", starter: true, pro: true },
  { name: "Custom Brand Logo & Sidebar Icon", starter: false, pro: true },
  {
    name: "Public Store / Shop Page (/store, /shop)",
    starter: false,
    pro: true,
  },
  { name: "Public Stay Booking Page (/stay)", starter: false, pro: true },
  { name: "KCB Buni Direct Settlement", starter: false, pro: true },
  // { name: "Staff Audit Logs & Activity Tracking", starter: false, pro: true },
  { name: "Roles & Permissions", starter: false, pro: true },
  // { name: 'Support Level', starter: 'Priority', pro: 'Dedicated Manager' },
];

import { SubscriptionExpiredBanner } from "../../components/shared/SubscriptionGuard";

// Partner split: 25% of every subscription payment goes to the referrer (75% retained by hlynk)
const PARTNER_SHARE_RATE = 0.25;

function ReferralsTab() {
  const { user, refreshUser } = useAuth();
  const referralCode = user?.referralCode;
  const referralLink = referralCode
    ? `${window.location.origin}/login?ref=${referralCode}`
    : "Generating...";

  // Simulator controls: number of businesses & average agreed monthly deal size
  const [providerCount, setProviderCount] = useState(3);
  const [avgDealMonthly, setAvgDealMonthly] = useState(10000);

  const perClientCut = Math.round(avgDealMonthly * PARTNER_SHARE_RATE);
  const monthlyProjected = providerCount * perClientCut;
  const annualProjected = monthlyProjected * 12;

  const { data: referralsRes, isLoading: refsLoading } = useQuery({
    queryKey: ["my-referrals"],
    queryFn: subscriptionsApi.getReferrals,
    refetchOnMount: "always",
  });
  const referrals = referralsRes?.data || [];

  useEffect(() => {
    if (!referralCode) refreshUser();
  }, [referralCode, refreshUser]);

  const copyToClipboard = async () => {
    if (!referralCode) {
      toast.loading("Generating your referral code...", { id: "ref-gen" });
      const updatedUser = await refreshUser();
      if (updatedUser?.referralCode) {
        const newLink = `${window.location.origin}/login?ref=${updatedUser.referralCode}`;
        navigator.clipboard.writeText(newLink);
        toast.success("Generated and copied to clipboard!", { id: "ref-gen" });
        return;
      }
      toast.error("Unable to generate code. Please try reloading the page.", {
        id: "ref-gen",
      });
      return;
    }
    navigator.clipboard.writeText(referralLink);
    toast.success("Referral link copied to clipboard!");
  };

  const sliderGradient = `linear-gradient(to right, #0D4A3E 0%, #0D4A3E ${((providerCount - 1) / 99) * 100}%, #e5e7eb ${((providerCount - 1) / 99) * 100}%, #e5e7eb 100%)`;

  return (
    <div className="space-y-8">
      {/* Hero banner */}
      <div className="bg-gray-900 p-6 sm:p-8 rounded-[.5rem] text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="bg-white/10 text-gray-300 px-2.5 py-1 rounded-full text-xs">
              Partner program
            </span>
            <span className="bg-emerald-400 text-emerald-950 px-2.5 py-1 rounded-full text-xs font-medium">
              25% recurring share
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold mb-2">
            Invite vendors to hlynk
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed max-w-xl mb-5">
            Negotiate tailored deals directly with businesses and earn{" "}
            <span className="font-semibold text-white">
              25% of every subscription payment
            </span>{" "}
            they make (while hlynk retains 75%)—paid every cycle they stay
            active.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white/5 p-2 rounded-[.5rem] sm:rounded-full border border-white/10 max-w-2xl">
            <div className="flex-1 px-3 py-2 font-medium text-gray-100 hl-mono text-xs sm:text-sm truncate">
              {referralLink}
            </div>
            <button
              onClick={copyToClipboard}
              className="w-full sm:w-auto px-5 py-2.5 bg-white text-gray-900 rounded-full text-xs font-medium hover:bg-gray-100 transition-colors"
            >
              Copy link
            </button>
          </div>
        </div>
      </div>

      {/* 75% / 25% split breakdown */}
      <div className="bg-white rounded-[.5rem] border border-gray-100 p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp size={15} className="text-[#0D4A3E]" />
          <h3 className="text-sm font-medium text-gray-900">
            How the 75% / 25% revenue split works
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-gray-600">
          <div className="rounded-[.5rem] bg-gray-50 p-4 border border-gray-100">
            <p className="font-semibold text-gray-900 mb-1">
              25% on Every Payment
            </p>
            <p className="leading-relaxed">
              Whenever a business you referred settles a subscription—first
              activation or any renewal—you earn{" "}
              <span className="font-semibold text-[#0D4A3E]">
                25% of the amount paid
              </span>{" "}
              while hlynk receives 75%.
            </p>
          </div>
          <div className="rounded-[.5rem] bg-emerald-50/60 p-4 border border-emerald-100">
            <p className="font-semibold text-gray-900 mb-1">
              Flexible Deal Pricing
            </p>
            <p className="leading-relaxed">
              Bring a client on{" "}
              <span className="font-semibold text-gray-900">KES 12,000/mo</span>{" "}
              and earn{" "}
              <span className="font-semibold text-[#0D4A3E]">KES 3,000/mo</span>
              ; close a{" "}
              <span className="font-semibold text-gray-900">KES 30,000/mo</span>{" "}
              account and earn{" "}
              <span className="font-semibold text-[#0D4A3E]">KES 7,500/mo</span>{" "}
              automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Earnings simulator */}
      <div className="bg-white rounded-[.5rem] border border-gray-100">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center gap-3">
          <TrendingUp size={15} className="text-gray-300" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-gray-900">
              Earnings simulator
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Estimate your recurring 25% cut across referred businesses
            </p>
          </div>
          <div className="bg-gray-50 px-3 py-1.5 rounded-[.5rem] border border-gray-100 text-center shrink-0">
            <p className="text-xs text-gray-400">Clients</p>
            <p className="text-base font-semibold text-gray-900 hl-mono leading-none">
              {providerCount}
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Deal rate presets */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-gray-600">
                Average client monthly rate
              </span>
              <span className="text-xs font-semibold text-[#0D4A3E] hl-mono">
                KES {avgDealMonthly.toLocaleString()} / mo (Your 25%: KES{" "}
                {perClientCut.toLocaleString()})
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[5000, 10000, 15000, 30000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAvgDealMonthly(amt)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    avgDealMonthly === amt
                      ? "bg-[#0D4A3E] border-[#0D4A3E] text-white"
                      : "bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                >
                  KES {amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Slider */}
          <div className="space-y-3">
            <div className="flex justify-between text-xs text-gray-400">
              <span>1 business</span>
              <span>100 businesses</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              value={providerCount}
              onChange={(e) => setProviderCount(Number(e.target.value))}
              className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
              style={{
                background: sliderGradient,
                outline: "none",
                WebkitAppearance: "none",
              }}
            />

            <div className="flex justify-between px-0.5">
              {[1, 25, 50, 75, 100].map((n) => (
                <button
                  key={n}
                  onClick={() => setProviderCount(n)}
                  className={`text-xs transition-colors ${providerCount === n ? "text-[#0D4A3E] font-medium" : "text-gray-300 hover:text-gray-500"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Projected totals banner */}
          <div className="bg-gray-900 p-5 rounded-[.5rem] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-gray-400 mb-0.5">
                Your 25% monthly recurring cut
              </p>
              <p className="text-xl sm:text-2xl font-semibold text-white hl-mono">
                KES {monthlyProjected.toLocaleString()}
                <span className="text-xs font-normal text-gray-400 ml-2">
                  (KES {annualProjected.toLocaleString()} / yr)
                </span>
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {providerCount} business{providerCount !== 1 ? "es" : ""} paying
                KES {avgDealMonthly.toLocaleString()}/mo · hlynk receives 75%
              </p>
            </div>
            <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-[.5rem] w-fit">
              <Star size={13} className="text-amber-400" fill="currentColor" />
              <span className="text-xs text-white">
                {providerCount >= 50
                  ? "Elite Referrer"
                  : providerCount >= 20
                    ? "Power Referrer"
                    : providerCount >= 5
                      ? "Active Referrer"
                      : "Getting Started"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Referral tracking table */}
      <div className="bg-white rounded-[.5rem] border border-gray-100">
        <div className="p-4 sm:p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users size={15} className="text-gray-300" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">
                Your referrals
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Track businesses that joined via your link
              </p>
            </div>
          </div>
          <span className="text-xs text-gray-400 hl-mono">
            {referrals.length} total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">
                  Biashara
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">
                  Joined
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">
                  Status
                </th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400 text-right">
                  Potential reward
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {refsLoading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-16 text-center text-sm text-gray-400"
                  >
                    Loading your referral list…
                  </td>
                </tr>
              ) : referrals.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-16 text-center text-sm text-gray-400"
                  >
                    You haven't referred any businesses yet. Share your link to
                    start earning!
                  </td>
                </tr>
              ) : (
                referrals.map((ref: any, i: number) => {
                  const isTrial = ref.subStatus === 2;
                  const latestPayout = ref.payouts?.[0];
                  const planName =
                    ref.planName === "MAX" ? "Business Pro" : "Starter";
                  const expectedCommission = ref.expectedCommission25 ?? null;

                  return (
                    <tr
                      key={i}
                      className="hover:bg-gray-50/60 transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-gray-900 text-sm">
                          {ref.businessName}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {planName} plan
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-gray-500 text-sm">
                        {new Date(ref.joinedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        {isTrial ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-50 text-amber-700 w-fit">
                              <ButtonLoader size={10} /> In trial
                            </span>
                            <p className="text-xs text-gray-400 ml-1">
                              Ends{" "}
                              {new Date(ref.trialEndDate).toLocaleDateString()}
                            </p>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-emerald-50 text-emerald-700 w-fit">
                            <Check size={10} /> Plan paid
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        {latestPayout ? (
                          <div className="flex flex-col items-end gap-0.5">
                            <p className="text-sm font-medium text-gray-900 hl-mono">
                              KES {Number(latestPayout.amount).toLocaleString()}
                            </p>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded ${latestPayout.status === "PENDING" ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"}`}
                            >
                              {latestPayout.status === "PENDING"
                                ? "Settlement pending"
                                : "Paid out"}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col items-end gap-0.5">
                            <p className="text-sm font-medium text-[#0D4A3E] hl-mono">
                              {expectedCommission
                                ? `KES ${Number(expectedCommission).toLocaleString()}`
                                : "25% share"}
                            </p>
                            <span className="text-xs text-gray-400">
                              {isTrial
                                ? "Trial (pending payment)"
                                : "Awaiting payment"}
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PayoutsTab() {
  const { data: payoutsRes, isLoading } = useQuery({
    queryKey: ["my-payouts"],
    queryFn: subscriptionsApi.getPayouts,
  });

  const stats = payoutsRes?.data?.summary;
  const history = payoutsRes?.data?.history || [];

  if (isLoading) {
    return (
      <div className="py-16 text-center text-sm text-gray-400">
        Calculating settlements…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-[#0D4A3E] p-6 sm:p-8 rounded-[.5rem] text-white relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 items-center">
          <div>
            <span className="bg-white/10 text-emerald-100 px-2.5 py-1 rounded-full text-xs mb-3 inline-block">
              Revenue share settlement
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold mb-2">
              Your paybill earnings
            </h2>
            <p className="text-emerald-100/70 text-sm leading-relaxed max-w-sm">
              Since you're using hlynk's shared Paybill infrastructures, a{" "}
              {((stats?.shareRate || 0) * 100).toFixed(0)}% platform fee is
              applied. We settle your net earnings every 7 days.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-white/5 p-4 rounded-[.5rem] border border-white/10">
              <p className="text-xs opacity-70 mb-1">Unsettled (net)</p>
              <p className="text-xl font-semibold hl-mono">
                KES {Math.floor(stats?.pendingNet || 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white/5 p-4 rounded-[.5rem] border border-white/10">
              <p className="text-xs opacity-70 mb-1">Total settled</p>
              <p className="text-xl font-semibold hl-mono">
                KES {Math.floor(stats?.settledNet || 0).toLocaleString()}
              </p>
              <div className="flex items-center gap-1.5 text-xs opacity-70 mt-2">
                <CheckCircle2 size={12} /> Verified payments
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-gray-900">
              Settlement history
            </h3>
            <span className="text-xs text-gray-400 hl-mono">
              {history.length} batches found
            </span>
          </div>

          <div className="bg-white rounded-[.5rem] border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">
                      Period / batch
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 text-right">
                      Gross volume
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 text-right">
                      Net payout
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {history.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-16 text-center text-sm text-gray-400"
                      >
                        No payouts processed yet. Settlements occur weekly.
                      </td>
                    </tr>
                  ) : (
                    history.map((row: any, i: number) => {
                      const net =
                        row.grossAmount * (1 - (stats?.shareRate || 0));
                      return (
                        <tr
                          key={i}
                          className="hover:bg-gray-50/60 transition-colors"
                        >
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-gray-900 text-sm">
                              {new Date(row.periodStart).toLocaleDateString(
                                "en-US",
                                { month: "short", day: "numeric" },
                              )}{" "}
                              -{" "}
                              {new Date(row.periodEnd).toLocaleDateString(
                                "en-US",
                                { month: "short", day: "numeric" },
                              )}
                            </p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {row.txCount} payments bundled
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-right text-gray-400 hl-mono text-sm">
                            KES {Number(row.grossAmount).toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5 text-right font-medium text-[#0D4A3E] hl-mono text-sm">
                            KES {Math.floor(net).toLocaleString()}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${row.payoutStatus === 1 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}
                            >
                              {row.payoutStatus === 1 ? "Settled" : "Unsettled"}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-900">
            Financial summary
          </h3>
          <div className="bg-white p-5 rounded-[.5rem] border border-gray-100 space-y-5">
            <div className="space-y-1">
              <p className="text-xs text-gray-400">Gross platform intake</p>
              <p className="text-xl font-semibold text-gray-900 hl-mono">
                KES{" "}
                {(
                  Number(stats?.pendingGross || 0) +
                  Number(stats?.settledGross || 0)
                ).toLocaleString()}
              </p>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-gray-50">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Platform share (10%)</span>
                <span className="font-medium text-red-500 hl-mono">
                  − KES{" "}
                  {Math.floor(
                    (Number(stats?.pendingGross || 0) +
                      Number(stats?.settledGross || 0)) *
                      0.1,
                  ).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Already settled</span>
                <span className="font-medium text-blue-500 hl-mono">
                  KES {Math.floor(stats?.settledNet || 0).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-[.5rem] border border-gray-100">
              <div className="flex items-center gap-2 text-xs text-[#0D4A3E] mb-1.5">
                <Smartphone size={13} /> Available for withdrawal
              </div>
              <p className="text-2xl font-semibold text-gray-900 hl-mono">
                KES {Math.floor(stats?.pendingNet || 0).toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                Funds are automatically sent to your registered M-Pesa number
                upon Super Admin approval.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionPage() {
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [showChangeModal, setShowChangeModal] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    "current" | "history" | "payouts" | "referrals"
  >(() => {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab")?.toLowerCase();
    if (["current", "history", "payouts", "referrals"].includes(tab || ""))
      return tab as any;
    return "current";
  });
  const [isWaitingForPayment, setIsWaitingForPayment] = useState(false);
  const [waitingPaymentId, setWaitingPaymentId] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);

  const [billingCycle, setBillingCycle] = useState<"1" | "6" | "12">("1");

  // ── STAFF ACCESS LOCK ──
  if (user?.role === "STAFF") {
    return (
      <div className="p-16 text-center flex flex-col items-center justify-center space-y-6">
        <div className="h-16 w-16 bg-red-50 text-red-600 rounded-[.5rem] flex items-center justify-center border border-red-100">
          <Shield size={28} />
        </div>
        <div className="max-w-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access restricted
          </h2>
          <p className="text-gray-500 text-sm leading-relaxed">
            Staff accounts are strictly prohibited from viewing or managing
            business billing plans. Please contact your administrator for
            assistance.
          </p>
        </div>
        <button
          onClick={() => window.history.back()}
          className="px-6 py-3 bg-gray-900 text-white rounded-[.5rem] text-sm font-medium hover:bg-black transition-colors"
        >
          Go back
        </button>
      </div>
    );
  }

  // History Filters
  const [historyPage, setHistoryPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");

  const { data: subResponse, isLoading: subLoading } = useQuery({
    queryKey: ["my-subscription"],
    queryFn: subscriptionsApi.getMe,
    refetchInterval: isWaitingForPayment ? 1500 : false,
  });

  const { data: historyResponse, isLoading: historyLoading } = useQuery({
    queryKey: ["billing-history", historyPage, statusFilter, planFilter],
    queryFn: () =>
      subscriptionsApi.getBillingHistory({
        page: historyPage,
        status: statusFilter || undefined,
        plan: planFilter || undefined,
        limit: 10,
      }),
    enabled: activeTab === "history" || isWaitingForPayment,
    refetchInterval: isWaitingForPayment ? 1500 : false,
  });

  const [paymentResultMessage, setPaymentResultMessage] = useState<
    string | null
  >(null);
  const [initialPlan, setInitialPlan] = useState<string | null>(null);

  const subscription = subResponse?.data;
  const history = historyResponse?.data?.payments || [];
  const pagination = historyResponse?.data?.pagination;

  const isTrial =
    Number(subscription?.status) === 2 ||
    String(subscription?.planName || "").toUpperCase() === "TRIAL";
  const targetEndDate = isTrial
    ? subscription?.trialEndDate || subscription?.endDate
    : subscription?.endDate;
  const isExpired =
    Number(subscription?.status) === 1 ||
    (!isTrial &&
      subscription?.endDate &&
      new Date(subscription.endDate) < new Date()) ||
    (isTrial && targetEndDate && new Date(targetEndDate) < new Date());

  // Watch for payment status change
  useEffect(() => {
    if (!isWaitingForPayment) return;

    const currentPlan = subResponse?.data?.planName;
    const currentStatus = subResponse?.data?.status;

    const historyLatest = historyResponse?.data?.payments?.[0];
    const specificPayment = waitingPaymentId
      ? historyResponse?.data?.payments?.find(
          (p: any) => p.id === waitingPaymentId,
        )
      : null;

    const paymentToTrack = specificPayment || historyLatest;

    const isPaid = paymentToTrack?.status === 0;
    const isCancelled = paymentToTrack?.status === 3;
    const isFailed =
      paymentToTrack?.status === 1 || paymentToTrack?.status === 4;

    const planChanged =
      initialPlan && currentPlan && initialPlan !== currentPlan;
    const statusActivated = (isExpired || isTrial) && currentStatus === 0;

    if (isPaid || planChanged || statusActivated) {
      setWaitingPaymentId(null);
      setIsWaitingForPayment(false);
      setPaymentResultMessage(null);

      queryClient.invalidateQueries({ queryKey: ["my-subscription"] });
      queryClient.invalidateQueries({ queryKey: ["billing-history"] });
      refreshUser();

      setActiveTab("current");

      toast.success("Payment Successful", {
        description: `Your ${currentPlan || "new"} plan is now active. All features are unlocked.`,
        icon: <CheckCircle2 className="text-emerald-500" />,
      });

      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
      return;
    }

    if (isCancelled || isFailed) {
      setWaitingPaymentId(null);
      setIsWaitingForPayment(false);

      const failureMsg = isCancelled
        ? "Transaction Cancelled"
        : "Payment Failed";
      const description = isCancelled
        ? "The STK push request was cancelled on the phone."
        : paymentToTrack?.message ||
          "M-Pesa could not process the payment. Please try again.";

      setPaymentResultMessage(failureMsg);
      toast.error(failureMsg, {
        description,
        icon: <AlertTriangle className="text-red-500" />,
      });

      setTimeout(() => setPaymentResultMessage(null), 8000);
    }
  }, [
    historyResponse,
    subResponse,
    isWaitingForPayment,
    waitingPaymentId,
    initialPlan,
    isExpired,
    isTrial,
    queryClient,
    refreshUser,
  ]);

  const renewMutation = useMutation({
    mutationFn: ({ phone, plan }: { phone: string; plan?: string }) =>
      subscriptionsApi.renew(phone, parseInt(billingCycle), plan),
    onSuccess: (data) => {
      setInitialPlan(subResponse?.data?.planName || null);
      toast.success(
        data.message ||
          "STK Push sent to your phone, Enter your pin to complete the transaction!",
      );
      setShowRenewModal(false);
      setIsWaitingForPayment(true);
      const paymentId = data.data?.paymentId || data.data?.id || data.id;
      if (paymentId) {
        setWaitingPaymentId(paymentId);
      }
      setTimeout(() => {
        setIsWaitingForPayment(false);
        setWaitingPaymentId(null);
      }, 90000);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  // Periodically verify with Safaricom while waiting for PIN confirmation
  useEffect(() => {
    if (!isWaitingForPayment || !waitingPaymentId) return;
    let cancelled = false;
    const interval = setInterval(async () => {
      if (cancelled) return;
      try {
        const res = await subscriptionsApi.verify(waitingPaymentId);
        const st = res?.data?.status;
        if (st === 0 || st === 1 || st === 3 || st === 4) {
          queryClient.invalidateQueries({ queryKey: ["my-subscription"] });
          queryClient.invalidateQueries({ queryKey: ["billing-history"] });
        }
      } catch (_) {}
    }, 9000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [isWaitingForPayment, waitingPaymentId, queryClient]);

  const verifyMutation = useMutation({
    mutationFn: (paymentId: string) => subscriptionsApi.verify(paymentId),
    onSuccess: (data) => {
      const statusMap: Record<number, string> = {
        0: "PAID",
        1: "FAILED",
        2: "PENDING",
        3: "CANCELLED",
        4: "ERROR",
      };
      const statusValue = data?.data?.status;
      const statusStr =
        typeof statusValue === "number"
          ? statusMap[statusValue] || "UNKNOWN"
          : statusValue;

      if (statusStr === "PAID" || statusValue === 0) {
        setIsWaitingForPayment(false);
        setWaitingPaymentId(null);
        toast.success("Payment verified successfully! Your plan is active.");
        queryClient.clear();
        refreshUser();

        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 2000);
      } else if (statusValue === 1 || statusValue === 3 || statusValue === 4) {
        setIsWaitingForPayment(false);
        setWaitingPaymentId(null);
        toast.error(data?.data?.message || `Transaction ${statusStr}`);
        queryClient.invalidateQueries({ queryKey: ["billing-history"] });
      } else {
        toast.info(
          data?.data?.message || "Still awaiting M-Pesa confirmation…",
        );
        queryClient.invalidateQueries({ queryKey: ["billing-history"] });
      }
    },
    onError: (err) => {
      toast.error(getErrorMessage(err));
    },
  });

  const manualPaymentMutation = useMutation({
    mutationFn: (payload: {
      planName: string;
      mpesaCode: string;
      amount?: number;
      phone?: string;
      months?: number;
    }) => subscriptionsApi.submitManualPayment(payload),
    onSuccess: (res) => {
      toast.success(
        res?.data?.message ||
          "M-Pesa code submitted! Our team will verify and activate your plan shortly.",
      );
      setManualCode("");
      setManualAmount("");
      setShowManualForm(false);
      setShowRenewModal(false);
      setShowChangeModal(false);
      queryClient.invalidateQueries({ queryKey: ["billing-history"] });
      setActiveTab("history");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const agreedMonthlyRate =
    subscription?.customMonthlyPrice != null &&
    Number(subscription.customMonthlyPrice) > 0
      ? Number(subscription.customMonthlyPrice)
      : null;
  const cycleMeta = getCycleMeta(billingCycle, agreedMonthlyRate);

  const renderManualSubmissionBox = (planId: string) => (
    <div className="pt-2 border-t border-gray-100">
      <button
        type="button"
        onClick={() => {
          setShowManualForm((v) => !v);
          if (!manualAmount && cycleMeta.totalAmount) {
            setManualAmount(String(cycleMeta.totalAmount));
          }
        }}
        className="w-full text-center text-xs font-medium text-[#0D4A3E] hover:underline py-1.5"
      >
        {showManualForm
          ? "Hide M-Pesa code form"
          : "Already paid via M-Pesa / Till / Bank? Submit confirmation code"}
      </button>
      {showManualForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!manualCode.trim()) {
              toast.error("Please enter your M-Pesa transaction code");
              return;
            }
            manualPaymentMutation.mutate({
              planName: planId,
              mpesaCode: manualCode.trim().toUpperCase(),
              amount: manualAmount ? Number(manualAmount) : undefined,
              phone: mpesaPhone.trim() || user?.phone || undefined,
              months: cycleMeta.months,
            });
          }}
          className="mt-2.5 space-y-2.5 bg-gray-50 p-3.5 rounded-xl border border-gray-200"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              placeholder="M-Pesa Code (e.g. UBF83K9P1Q)"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-mono uppercase outline-none focus:border-[#0D4A3E]"
              required
            />
            <input
              type="number"
              min="1"
              placeholder="Amount paid (KES, optional)"
              value={manualAmount}
              onChange={(e) => setManualAmount(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D4A3E]"
            />
          </div>
          <button
            type="submit"
            disabled={manualPaymentMutation.isPending}
            className="w-full bg-[#0D4A3E] text-white py-2.5 rounded-lg text-xs font-semibold hover:bg-[#0A3D33] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {manualPaymentMutation.isPending && <ButtonLoader size={13} />}
            Submit Code for Instant Verification
          </button>
        </form>
      )}
    </div>
  );

  if (subLoading)
    return (
      <div className="flex h-96 items-center justify-center">
        <InlineLoader size="lg" color="text-[#0D4A3E]" />
      </div>
    );

  return (
    <div className="space-y-8 pt-4">
      {isWaitingForPayment && (
        <div
          className={`${paymentResultMessage ? (paymentResultMessage.includes("Success") || paymentResultMessage.includes("active") ? "bg-emerald-50 border-emerald-100 text-emerald-800" : "bg-red-50 border-red-100 text-red-800") : "bg-emerald-50 border-emerald-100 text-emerald-800"} border px-5 py-4 rounded-[.5rem] flex items-center justify-between gap-4`}
        >
          <div className="flex items-center gap-3">
            {paymentResultMessage ? (
              paymentResultMessage.includes("Success") ||
              paymentResultMessage.includes("active") ? (
                <CheckCircle2 size={20} className="text-emerald-600" />
              ) : (
                <AlertTriangle size={20} className="text-red-600" />
              )
            ) : (
              <ButtonLoader size={20} className="text-emerald-600" />
            )}
            <div>
              <h4 className="font-medium text-sm">
                {paymentResultMessage
                  ? "Transaction finalized"
                  : historyResponse?.data?.payments?.[0]?.status === 2
                    ? "Awaiting your PIN…"
                    : "Waiting for M-Pesa…"}
              </h4>
              <p className="text-xs mt-0.5">
                {paymentResultMessage ||
                  (historyResponse?.data?.payments?.[0]?.status === 2
                    ? "We've sent the prompt. Please enter your M-Pesa PIN on your phone to complete the activation."
                    : "Requesting an STK prompt from Safaricom via Qorami Paybill. Please keep your phone unlocked.")}
              </p>
            </div>
          </div>

          {!paymentResultMessage &&
            (waitingPaymentId || historyResponse?.data?.payments?.[0]?.id) && (
              <button
                onClick={() =>
                  verifyMutation.mutate(
                    (waitingPaymentId ||
                      historyResponse?.data?.payments?.[0]?.id) as string,
                  )
                }
                disabled={verifyMutation.isPending}
                className="px-3 py-2 bg-white border border-emerald-100 rounded-[.5rem] text-xs text-emerald-600 hover:bg-emerald-50 transition-colors flex items-center gap-2"
              >
                {verifyMutation.isPending ? (
                  <ButtonLoader size={12} />
                ) : (
                  <RefreshCcw size={12} />
                )}
                Check status
              </button>
            )}
        </div>
      )}

      <SubscriptionExpiredBanner expired={isExpired} />

      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Subscription</h1>
          <p className="text-sm text-gray-400">
            "Know your real profit. Not just what came in — what stayed."
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap bg-gray-100 p-1 rounded-full gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab("current")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === "current" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
          >
            Manage plan
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === "history" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
          >
            Billing history
          </button>
          <button
            onClick={() => setActiveTab("referrals")}
            className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === "referrals" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
          >
            Refer & earn
          </button>
          {user?.isRented === 1 && (
            <button
              onClick={() => setActiveTab("payouts")}
              className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${activeTab === "payouts" ? "bg-white text-gray-900 shadow-sm" : "text-gray-400 hover:text-gray-600"}`}
            >
              Payouts hub
            </button>
          )}
        </div>
      </div>

      {activeTab === "current" ? (
        <>
          {isTrial && !isExpired && (
            <div className="bg-[#0D4A3E] text-white p-6 rounded-[.5rem] flex flex-col md:flex-row justify-between items-center gap-6">
              <div>
                <h3 className="text-base font-semibold">
                  You're exploring hlynk on a 14-day free trial
                </h3>
                <p className="text-emerald-100 text-sm">
                  No payment required. See your real profit before you pay.
                </p>
              </div>
              <div className="bg-white/10 px-5 py-3 rounded-[.5rem] border border-white/10 flex flex-col items-center">
                <p className="text-xs opacity-70 mb-1">Trial ends in</p>
                <p className="text-xl font-semibold hl-mono">
                  {targetEndDate
                    ? Math.ceil(
                        (new Date(targetEndDate).getTime() -
                          new Date().getTime()) /
                          (1000 * 60 * 60 * 24),
                      )
                    : 0}{" "}
                  days
                </p>
              </div>
            </div>
          )}

          <div className="bg-gray-50 border border-gray-100 p-6 rounded-[.5rem] space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 bg-white rounded-[.5rem] flex items-center justify-center text-[#0D4A3E] border border-gray-100">
                  <Smartphone size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">
                    Billing cycle
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Select your commitment period to unlock bulk savings.
                  </p>
                </div>
              </div>

              <div className="flex bg-slate-200 p-1 rounded-full">
                {[
                  { id: "1", label: "Monthly", days: 30 },
                  { id: "6", label: "Half year", days: 180, promo: "Save 5%" },
                  {
                    id: "12",
                    label: "Full year",
                    days: 365,
                    promo: "Save 10%",
                  },
                ].map((cycle) => (
                  <button
                    key={cycle.id}
                    onClick={() => setBillingCycle(cycle.id as any)}
                    className={`px-5 py-2.5 rounded-full text-xs font-medium transition-colors relative ${billingCycle === cycle.id ? "bg-[#0D4A3E] text-white" : "text-gray-400 hover:text-gray-600"}`}
                  >
                    {cycle.label}
                    {cycle.promo && (
                      <span className="absolute -top-2 -right-2 bg-amber-400 text-amber-950 px-1.5 py-0.5 rounded-full text-[9px] font-medium">
                        {cycle.promo}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-gray-100">
              <div className="flex items-center gap-2 mb-1.5">
                <Zap
                  size={14}
                  className={
                    billingCycle !== "1" ? "text-amber-500" : "text-gray-300"
                  }
                />
                <span className="text-xs font-medium text-[#0D4A3E]">
                  Instant activation reward
                </span>
              </div>
              <p className="text-xs text-gray-500">
                {billingCycle === "1" &&
                  "30-day active cycle — renewals stack onto any remaining days."}
                {billingCycle === "6" &&
                  "Secure your business for 180 days today."}
                {billingCycle === "12" &&
                  "Full year coverage (365 days) with priority support included."}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-[.5rem] border border-gray-100">
            <div className="max-w-xl space-y-5">
              <span
                className={`px-2.5 py-1 rounded-full text-xs ${isExpired ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"}`}
              >
                {isExpired
                  ? "Expired"
                  : isTrial
                    ? "Free trial"
                    : "Active subscription"}
              </span>
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                {isTrial
                  ? "Free Trial"
                  : PLANS.find((p) => p.id === subscription?.planName)?.name ||
                    "Starter"}
              </h2>
              <p className="text-gray-500 text-sm leading-relaxed">
                {isTrial
                  ? "Explore all features free for 14 days. Grow your business risk-free."
                  : PLANS.find((p) => p.id === subscription?.planName)?.desc ||
                    "Your current subscription plan details."}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-2 gap-4 py-1">
                <div className="space-y-1 bg-gray-50 p-4 rounded-[.5rem] border border-gray-100">
                  <p className="text-xs text-gray-400 flex items-center gap-1.5">
                    <Calendar size={13} className="text-gray-300" />{" "}
                    {isTrial ? "Trial ends" : "Next billing date"}
                  </p>
                  <p className="text-sm font-medium text-gray-900 hl-mono">
                    {targetEndDate
                      ? new Date(targetEndDate).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
                <div className="space-y-1 bg-[#FCEFD9]/60 p-4 rounded-xl border border-amber-100">
                  <p className="text-xs text-gray-500 flex items-center gap-1.5">
                    <CreditCard size={13} className="text-amber-700" /> Plan
                    &amp; billing
                  </p>
                  <p className="text-sm font-semibold text-[#0D4A3E]">
                    {isTrial
                      ? "Free (14-day trial)"
                      : cycleMeta.totalAmount
                        ? `KES ${cycleMeta.totalAmount.toLocaleString()}`
                        : "Tailored package"}
                    <span className="text-xs font-normal text-gray-500 ml-1">
                      · {cycleMeta.label}
                    </span>
                  </p>
                  {subscription?.billingNote && (
                    <p className="text-[11px] text-amber-900/75">
                      {subscription.billingNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col-2 sm:flex-row gap-3 pt-1">
                <button
                  onClick={() => {
                    setMpesaPhone(user?.phone || "");
                    setShowManualForm(false);
                    setShowRenewModal(true);
                  }}
                  className="w-full sm:w-auto px-5 py-3 rounded-full text-sm font-medium transition-colors bg-[#0D4A3E] text-white hover:bg-[#0A3D33]"
                >
                  Renew / Extend (
                  {billingCycle === "1"
                    ? "1 month"
                    : billingCycle === "6"
                      ? "6 months"
                      : "1 year"}
                  )
                </button>
                <button
                  onClick={() => {
                    setMpesaPhone(user?.phone || "");
                    setSelectedPlan(
                      PLANS.find(
                        (p) =>
                          p.id ===
                          (subscription?.planName === "PLUS" ? "MAX" : "PLUS"),
                      ) || PLANS[0],
                    );
                    setShowManualForm(false);
                    setShowChangeModal(true);
                  }}
                  className="w-full sm:w-auto bg-white text-gray-600 px-5 py-3 rounded-full text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  Change my plan
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-[.5rem] border border-gray-100">
            <div className="mb-6">
              <h3 className="text-base font-semibold text-gray-900 mb-1">
                Compare hlynk packages
              </h3>
              <p className="text-sm text-gray-400">
                Choose the level of control your business needs.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className="py-3 px-4 text-xs font-medium text-gray-400">
                      Feature
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-teal-700 text-center">
                      Starter
                    </th>
                    <th className="py-3 px-4 text-xs font-semibold text-purple-700 text-center">
                      Business Pro
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {FEATURE_COMPARISON.map((f: any, i) => (
                    <tr
                      key={i}
                      className="hover:bg-gray-50/60 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-gray-700 text-sm">
                        {f.name}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {typeof f.starter === "string" ? (
                          <span className="text-xs font-medium text-teal-600 hl-mono">
                            {f.starter}
                          </span>
                        ) : f.starter ? (
                          <CheckCircle2
                            size={16}
                            className="mx-auto text-teal-500"
                          />
                        ) : (
                          <span className="text-gray-200">✕</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {typeof f.pro === "string" ? (
                          <span className="text-xs font-medium text-purple-600 hl-mono">
                            {f.pro}
                          </span>
                        ) : f.pro ? (
                          <CheckCircle2
                            size={16}
                            className="mx-auto text-purple-500"
                          />
                        ) : (
                          <span className="text-gray-200">✕</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : activeTab === "history" ? (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-[.5rem] border border-gray-100">
            <div className="flex items-center gap-2 text-gray-400 mr-1">
              <Filter size={14} />
              <span className="text-xs">Filter by:</span>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setHistoryPage(1);
              }}
              className="bg-gray-50 border-none rounded-[.5rem] px-3 py-2 text-xs text-gray-600 outline-none focus:ring-2 focus:ring-gray-200 min-w-[130px]"
            >
              <option value="">All statuses</option>
              <option value="PAID">Paid only</option>
              <option value="PENDING">Pending</option>
              <option value="FAILED">Failed</option>
            </select>

            <select
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value);
                setHistoryPage(1);
              }}
              className="bg-gray-50 border-none rounded-[.5rem] px-3 py-2 text-xs text-gray-600 outline-none focus:ring-2 focus:ring-gray-200 min-w-[130px]"
            >
              <option value="">All plans</option>
              <option value="PLUS">Starter</option>
              <option value="MAX">Business Pro</option>
            </select>

            <div className="ml-auto text-xs text-gray-300">
              Showing {history.length} of {pagination?.total || 0} records
            </div>
          </div>

          <div className="bg-white rounded-[.5rem] border border-gray-100">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">
                      Date
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">
                      Reference
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">
                      Receipt
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 text-right">
                      Amount
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400">
                      Status
                    </th>
                    <th className="px-4 py-3 text-right"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {historyLoading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-16 text-center text-sm text-gray-400"
                      >
                        Loading history…
                      </td>
                    </tr>
                  ) : history.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-16 text-center text-sm text-gray-400"
                      >
                        No billing records found matching your filters.
                      </td>
                    </tr>
                  ) : (
                    history.map((inv: any) => (
                      <tr
                        key={inv.id}
                        className="hover:bg-gray-50/60 transition-colors"
                      >
                        <td className="px-4 py-3.5 font-medium text-gray-900 text-sm">
                          {new Date(inv.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "numeric",
                          })}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="text-gray-400 text-xs hl-mono">
                            {inv.reference}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {formatPlanLabel(inv.plan)}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          {inv.mpesaReceipt ? (
                            <span className="text-xs hl-mono text-emerald-700 bg-emerald-50 px-2 py-1 rounded-[.5rem]">
                              {inv.mpesaReceipt}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-300">
                              No receipt
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-gray-900 hl-mono text-right text-sm">
                          KES {Number(inv.amount).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              inv.status === 0
                                ? "bg-emerald-50 text-emerald-700"
                                : inv.status === 1
                                  ? "bg-red-50 text-red-700"
                                  : inv.status === 3
                                    ? "bg-amber-50 text-amber-700"
                                    : inv.status === 4
                                      ? "bg-red-50 text-red-700"
                                      : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {inv.status === 0
                              ? "Paid"
                              : inv.status === 1
                                ? "Failed"
                                : inv.status === 3
                                  ? "Cancelled"
                                  : inv.status === 4
                                    ? "Error"
                                    : "Pending"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="flex justify-end items-center gap-1">
                            {inv.status === 2 && (
                              <button
                                onClick={() => verifyMutation.mutate(inv.id)}
                                disabled={verifyMutation.isPending}
                                title="Verify payment"
                                className="h-7 w-7 rounded-[.5rem] bg-gray-50 text-gray-400 flex items-center justify-center hover:bg-gray-100 hover:text-gray-900 transition-colors"
                              >
                                {verifyMutation.isPending ? (
                                  <ButtonLoader size={13} />
                                ) : (
                                  <RefreshCcw size={13} />
                                )}
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedTransaction(inv)}
                              className="h-7 w-7 rounded-[.5rem] bg-gray-50 text-gray-400 flex items-center justify-center hover:bg-gray-100 hover:text-gray-900 transition-colors"
                              title="View details"
                            >
                              <Eye size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="p-4 border-t border-gray-100">
                <Pagination
                  page={historyPage}
                  pages={pagination.totalPages}
                  total={pagination.total}
                  onPageChange={setHistoryPage}
                  label="Transactions"
                />
              </div>
            )}
          </div>
        </div>
      ) : activeTab === "payouts" ? (
        <PayoutsTab />
      ) : (
        <ReferralsTab />
      )}

      {/* Renew Modal */}
      {showRenewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4">
          <div className="bg-white rounded-[.5rem] shadow-lg w-full max-w-md p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div className="h-10 w-10 rounded-[.5rem] bg-emerald-50 border border-emerald-100 text-[#0D4A3E] flex items-center justify-center">
                <Smartphone size={18} />
              </div>
              <button
                onClick={() => setShowRenewModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {cycleMeta.totalAmount
                ? "Complete M-Pesa payment"
                : "Renew or extend your plan"}
            </h3>
            <p className="text-gray-500 text-sm mb-5 leading-relaxed">
              {cycleMeta.totalAmount
                ? "Send an instant M-Pesa STK prompt to your registered number for the agreed amount — any active days carry over seamlessly."
                : "We tailor every renewal around your business needs. Reach out or submit your M-Pesa code to activate right away!"}
            </p>
            {cycleMeta.totalAmount ? (
              <div className="mb-4 rounded-xl bg-sky-50 border border-sky-200/80 px-3.5 py-2.5 text-xs text-sky-950 leading-relaxed">
                <strong>Heads up:</strong> hlynk is operated by <strong>QORAMI CORPORATION LIMITED</strong>. Your M-Pesa STK pop-up will show <strong>Qorami</strong>.
              </div>
            ) : null}

            <div className="space-y-3">
              <div className="bg-[#FCEFD9]/70 p-4 rounded-xl border border-amber-100 text-xs text-amber-950 space-y-1">
                <p className="font-semibold">
                  Plan: {formatPlanLabel(subscription?.planName)}
                </p>
                <p className="text-amber-900/75">
                  Cycle: {cycleMeta.label}
                  {cycleMeta.totalAmount
                    ? ` · Agreed amount: KES ${cycleMeta.totalAmount.toLocaleString()}`
                    : ""}
                </p>
              </div>

              {cycleMeta.totalAmount ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!mpesaPhone.trim()) {
                      toast.error(
                        "Enter the M-Pesa phone number to receive the STK prompt",
                      );
                      return;
                    }
                    renewMutation.mutate({
                      phone: mpesaPhone.trim(),
                      plan: ["PLUS", "MAX"].includes(
                        String(subscription?.planName || "").toUpperCase(),
                      )
                        ? String(subscription?.planName).toUpperCase()
                        : "MAX",
                    });
                  }}
                  className="space-y-3 bg-emerald-50/70 p-4 rounded-xl border border-emerald-100"
                >
                  <div>
                    <label className="block text-xs font-medium text-emerald-950 mb-1">
                      Associated M-Pesa phone number
                    </label>
                    <input
                      type="tel"
                      placeholder="07XX XXX XXX"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4A3E]"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={renewMutation.isPending}
                    className="w-full bg-[#0D4A3E] text-white py-3 rounded-xl text-sm font-semibold hover:bg-[#0A3D33] transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-60"
                  >
                    {renewMutation.isPending && <ButtonLoader size={14} />}
                    Send STK Prompt · Pay KES{" "}
                    {cycleMeta.totalAmount.toLocaleString()}
                  </button>
                </form>
              ) : (
                <>
                  <a
                    href={`https://wa.me/254750954980?text=${encodeURIComponent(
                      `Hi hlynk team! I'd like to renew my ${formatPlanLabel(
                        subscription?.planName,
                      )} plan for ${user?.businessName || "my business"} (${cycleMeta.label}).`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 rounded-xl text-sm font-semibold bg-[#0D4A3E] text-white hover:bg-[#0A3D33] shadow-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={16} />
                    Chat on WhatsApp (0750 954 980)
                  </a>

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href="tel:+254790590653"
                      className="bg-[#CBE6FF] text-sky-950 py-2.5 rounded-xl text-xs font-semibold hover:brightness-95 transition flex items-center justify-center gap-1.5"
                    >
                      <Phone size={14} /> Call 0790 590 653
                    </a>
                    <a
                      href={`mailto:info@hlynk.co.ke?subject=${encodeURIComponent(
                        `Plan Renewal — ${user?.businessName || "hlynk Partner"}`,
                      )}`}
                      className="bg-[#DFD7FF] text-violet-950 py-2.5 rounded-xl text-xs font-semibold hover:brightness-95 transition flex items-center justify-center gap-1.5"
                    >
                      <Mail size={14} /> Email Team
                    </a>
                  </div>

                  {renderManualSubmissionBox(
                    ["PLUS", "MAX"].includes(
                      String(subscription?.planName || "").toUpperCase(),
                    )
                      ? String(subscription?.planName).toUpperCase()
                      : "MAX",
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Change Plan Modal */}
      {showChangeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-gray-50 rounded-[.5rem] shadow-lg w-full max-w-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Explore hlynk packages
                </h3>
                <p className="text-gray-500 text-sm">
                  Pick the tier that fits your workflow and chat with us for a
                  tailored rate.
                </p>
              </div>
              <button
                onClick={() => setShowChangeModal(false)}
                className="h-8 w-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {PLANS.map((plan) => (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan)}
                  className={`p-5 rounded-xl cursor-pointer transition-colors border flex flex-col ${selectedPlan?.id === plan.id ? "bg-[#C8F3DC]/40 border-[#0D4A3E]" : "bg-white border-gray-100 hover:border-gray-200"}`}
                >
                  <div className="h-9 w-9 rounded-lg bg-[#FCEFD9] text-amber-900 flex items-center justify-center mb-3">
                    <Star size={16} />
                  </div>
                  <h4 className="text-base font-semibold text-gray-900 mb-1">
                    {plan.name}
                  </h4>
                  <p className="text-xs font-semibold text-[#0D4A3E] mb-2">
                    Tailored to your business scale
                  </p>
                  <p className="text-xs text-gray-500 leading-relaxed mb-4 flex-1">
                    {plan.desc}
                  </p>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedPlan?.id === plan.id ? "bg-[#0D4A3E] border-[#0D4A3E] text-white" : "border-gray-200"}`}
                  >
                    {selectedPlan?.id === plan.id && <CheckCircle2 size={10} />}
                  </div>
                </div>
              ))}
            </div>

            {selectedPlan &&
              (cycleMeta.totalAmount &&
              selectedPlan.id === subscription?.planName ? (
                <div className="bg-[#FFFDF8] p-5 rounded-xl border border-emerald-100 space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Pay for {selectedPlan.name} ({cycleMeta.label})
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Agreed amount:{" "}
                      <span className="font-semibold text-[#0D4A3E]">
                        KES {cycleMeta.totalAmount.toLocaleString()}
                      </span>
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!mpesaPhone.trim()) {
                        toast.error(
                          "Enter the M-Pesa phone number to receive the STK prompt",
                        );
                        return;
                      }
                      setShowChangeModal(false);
                      renewMutation.mutate({
                        phone: mpesaPhone.trim(),
                        plan: selectedPlan.id,
                      });
                    }}
                    className="space-y-3"
                  >
                    <input
                      type="tel"
                      placeholder="07XX XXX XXX"
                      value={mpesaPhone}
                      onChange={(e) => setMpesaPhone(e.target.value)}
                      className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#0D4A3E]"
                      required
                    />
                    <button
                      type="submit"
                      disabled={renewMutation.isPending}
                      className="w-full bg-[#0D4A3E] text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-[#0A3D33] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      {renewMutation.isPending && <ButtonLoader size={14} />}
                      Send STK Prompt · Pay KES{" "}
                      {cycleMeta.totalAmount.toLocaleString()}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="bg-[#FFFDF8] p-5 rounded-xl border border-amber-100 space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Ready to activate {selectedPlan.name}?
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Our team will set up a package tailored to{" "}
                      {user?.businessName || "your business"} — no rigid
                      pricing, just what fits your team.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={`https://wa.me/254750954980?text=${encodeURIComponent(
                        `Hi hlynk team! We'd like to discuss the ${selectedPlan.name} package for ${user?.businessName || "our business"}.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[200px] bg-[#0D4A3E] text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-[#0A3D33] transition-colors flex items-center justify-center gap-2"
                    >
                      <MessageCircle size={16} />
                      WhatsApp Us for {selectedPlan.name}
                    </a>
                    <a
                      href="tel:+254790590653"
                      className="bg-[#CBE6FF] text-sky-950 px-4 py-3 rounded-xl text-xs font-semibold hover:brightness-95 transition flex items-center justify-center gap-1.5"
                    >
                      <Phone size={14} /> 0790 590 653
                    </a>
                    <a
                      href={`mailto:info@hlynk.co.ke?subject=${encodeURIComponent(
                        `${selectedPlan.name} Plan Inquiry — ${user?.businessName || "hlynk"}`,
                      )}`}
                      className="bg-[#DFD7FF] text-violet-950 px-4 py-3 rounded-xl text-xs font-semibold hover:brightness-95 transition flex items-center justify-center gap-1.5"
                    >
                      <Mail size={14} /> Email
                    </a>
                  </div>

                  {renderManualSubmissionBox(selectedPlan.id)}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Transaction detail modal */}
      {selectedTransaction && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-gray-900/50 p-4">
          <div className="bg-white rounded-[.5rem] shadow-lg w-full max-w-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="bg-gray-50 p-5 sm:p-6 flex justify-between items-center border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div
                  className={`h-9 w-9 rounded-[.5rem] flex items-center justify-center border ${
                    selectedTransaction.status === 0
                      ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                      : selectedTransaction.status === 1
                        ? "bg-red-50 text-red-600 border-red-100"
                        : "bg-amber-50 text-amber-600 border-amber-100"
                  }`}
                >
                  <CreditCard size={17} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">
                    Transaction details
                  </h3>
                  <p className="text-xs text-gray-400">
                    View comprehensive billing data
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTransaction(null)}
                className="h-8 w-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 hover:text-gray-900 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-xs text-gray-400">Date & time</p>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(selectedTransaction.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-400">Internal reference</p>
                  <p className="text-sm font-medium text-[#0D4A3E] hl-mono">
                    {selectedTransaction.reference}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-400">M-Pesa receipt</p>
                  <p className="text-sm font-medium text-gray-900 hl-mono">
                    {selectedTransaction.mpesaReceipt || "N/A"}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-400">M-Pesa number</p>
                  <p className="text-sm font-medium text-gray-900 hl-mono">
                    {selectedTransaction.phone || "N/A"}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-[.5rem] p-4 sm:p-5 border border-gray-100 flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">
                    Subscription plan
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {selectedTransaction.plan} tier
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 mb-0.5">Amount paid</p>
                  <p className="text-lg font-semibold text-gray-900 hl-mono">
                    KES {Number(selectedTransaction.amount).toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs ${
                      selectedTransaction.status === 0
                        ? "bg-emerald-50 text-emerald-700"
                        : selectedTransaction.status === 1
                          ? "bg-red-50 text-red-700"
                          : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {selectedTransaction.status === 0
                      ? "Transaction successful"
                      : selectedTransaction.status === 1
                        ? "Transaction failed"
                        : selectedTransaction.status === 3
                          ? "Transaction cancelled"
                          : "Payment pending"}
                  </span>
                </div>

                {selectedTransaction.message && (
                  <div className="bg-gray-50 p-3 rounded-[.5rem] border border-dashed border-gray-200">
                    <p className="text-xs text-gray-400 mb-1 flex items-center gap-1.5">
                      <Info size={12} /> Gateway response
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed italic">
                      "{selectedTransaction.message}"
                    </p>
                  </div>
                )}

                {(selectedTransaction.rawPayload ||
                  selectedTransaction.rawResponse) && (
                  <div className="bg-gray-900 rounded-[.5rem] p-4 overflow-hidden border border-gray-800">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-xs text-gray-500 flex items-center gap-1.5">
                        <Zap size={12} className="text-amber-400" /> Technical
                        conversation
                      </p>
                      <span className="text-xs text-gray-600 hl-mono">
                        Forensic audit
                      </span>
                    </div>
                    <div className="max-h-40 overflow-y-auto">
                      <pre className="text-xs text-emerald-400/90 hl-mono leading-relaxed whitespace-pre-wrap">
                        {(() => {
                          try {
                            const payload =
                              selectedTransaction.rawPayload ||
                              selectedTransaction.rawResponse;
                            const parsed =
                              typeof payload === "string"
                                ? JSON.parse(payload)
                                : payload;
                            return JSON.stringify(parsed, null, 2);
                          } catch (e) {
                            return (
                              selectedTransaction.rawPayload ||
                              selectedTransaction.rawResponse
                            );
                          }
                        })()}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 bg-gray-900 text-white rounded-[.5rem] text-sm font-medium hover:bg-black transition-colors flex items-center justify-center gap-2"
                >
                  <Download size={14} /> Download receipt
                </button>
                <button
                  onClick={() => setSelectedTransaction(null)}
                  className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-500 rounded-[.5rem] text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
