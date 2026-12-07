import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../lib/api/providers";
import { toast } from "sonner";
import {
  Banknote,
  Clock,
  AlertCircle,
  Search,
  Star,
  Smartphone,
  Copy,
  Check,
  Phone,
  MessageCircle,
  Building2,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { formatDate } from "../../lib/utils/date";
import { getErrorMessage } from "../../lib/utils/error";

// Normalise a Kenyan number to international digits only (e.g. 0712345678 -> 254712345678)
function toInternational(raw: string): string {
  let d = (raw || "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("254")) return d;
  if (d.startsWith("0")) return "254" + d.slice(1);
  if (d.length === 9) return "254" + d;
  return d;
}

function PhoneActions({
  phone,
  copied,
  onCopy,
}: {
  phone: string;
  copied: boolean;
  onCopy: () => void;
}) {
  const intl = toInternational(phone);
  const btn =
    "h-7 w-7 rounded-lg flex items-center justify-center border transition-all active:scale-95 cursor-pointer shrink-0";

  return (
    <div className="inline-flex items-center gap-1.5 flex-wrap">
      <span className="font-mono text-xs font-black text-slate-900 tracking-wide bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
        {phone}
      </span>
      <div className="flex items-center gap-1">
        <a
          href={`tel:+${intl}`}
          title="Direct Call"
          aria-label={`Call ${phone}`}
          className={`${btn} bg-white border-slate-200 text-slate-700 hover:bg-slate-100 shadow-xs`}
        >
          <Phone size={12} />
        </a>
        <a
          href={`https://wa.me/${intl}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Chat on WhatsApp"
          aria-label={`WhatsApp ${phone}`}
          className={`${btn} bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 shadow-xs`}
        >
          <MessageCircle size={12} />
        </a>
        <button
          type="button"
          onClick={onCopy}
          title="Copy phone number"
          aria-label="Copy number"
          className={`${btn} bg-white border-slate-200 text-slate-500 hover:bg-slate-100 shadow-xs`}
        >
          {copied ? (
            <Check size={12} className="text-emerald-600" />
          ) : (
            <Copy size={12} />
          )}
        </button>
      </div>
    </div>
  );
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  PENDING: { label: "Pending", cls: "bg-amber-100 text-amber-800" },
  PAID: { label: "Settled", cls: "bg-emerald-100 text-emerald-800" },
  PROCESSING: { label: "Processing", cls: "bg-blue-100 text-blue-800" },
  FAILED: { label: "Failed", cls: "bg-red-100 text-red-700" },
};

export default function PayoutsManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "PAID">("ALL");
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedPhone(text);
    toast.success("Number copied");
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  const { data: payoutData, isLoading } = useQuery({
    queryKey: ["admin-payouts"],
    queryFn: () => adminApi.getPayouts(),
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
    queryClient.invalidateQueries({ queryKey: ["admin-referral-registry"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    queryClient.invalidateQueries({ queryKey: ["financial-stats"] });
  };

  const markPaidMutation = useMutation({
    mutationFn: ({
      tenantId,
      payoutId,
      disburse,
    }: {
      tenantId: string;
      payoutId?: string;
      disburse?: boolean;
    }) => adminApi.markPayoutPaid(tenantId, { payoutId, disburse }),
    onSuccess: (res: any) => {
      toast.success(res.message || "Payout processed successfully");
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(getErrorMessage(err) || "Failed to process payout");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({
      payoutId,
      status,
    }: {
      payoutId: string;
      status: "PENDING" | "PAID" | "FAILED";
    }) => adminApi.updatePayoutStatus(payoutId, status),
    onSuccess: (res: any) => {
      toast.success(res.message || "Payout status updated");
      invalidateAll();
    },
    onError: (err: any) => {
      toast.error(getErrorMessage(err) || "Failed to update payout status");
    },
  });

  const payouts: any[] = payoutData?.data?.payouts || [];
  const accrued: any[] = payoutData?.data?.accrued || [];
  const summary = payoutData?.data?.summary || {
    totalDue: 0,
    totalSettled: 0,
    pendingCount: 0,
    settledCount: 0,
    totalAccrued: 0,
  };

  const filteredPayouts = payouts.filter((p: any) => {
    const st = String(p.status || "PENDING").toUpperCase();
    if (statusFilter === "PENDING" && st !== "PENDING" && st !== "FAILED") {
      return false;
    }
    if (statusFilter === "PAID" && st !== "PAID") {
      return false;
    }

    const q = search.toLowerCase().trim();
    if (!q) return true;
    return [
      p.businessName,
      p.recipientName,
      p.destinationPhone,
      p.referrerName,
      p.referrerPhone,
      p.referrerPayoutPhone,
      p.referrerBusinessName,
      p.referrerCode,
      p.subscriberBusinessName,
      p.subscriberContactName,
      p.subscriberPhone,
      p.message,
    ].some((v) => v && String(v).toLowerCase().includes(q));
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-50 animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary */}
      <dl className="grid grid-cols-1 sm:grid-cols-3 overflow-hidden rounded-xl bg-[#FFFDF8] shadow-sm">
        <button
          type="button"
          onClick={() => setStatusFilter("PENDING")}
          className="bg-[#FCEFD9] p-6 text-left transition-all hover:brightness-95"
        >
          <dt className="text-xs font-medium text-amber-950/75">
            Pending Payouts ({summary.pendingCount || 0})
          </dt>
          <dd className="mt-2 font-serif text-2xl tabular-nums text-amber-950">
            KES {Number(summary.totalDue || 0).toLocaleString()}
          </dd>
          <p className="mt-1 text-xs text-amber-900/70">Awaiting settlement</p>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("PAID")}
          className="bg-[#C8F3DC] p-6 text-left transition-all hover:brightness-95"
        >
          <dt className="text-xs font-medium text-emerald-950/75">
            Settled Payouts ({summary.settledCount || 0})
          </dt>
          <dd className="mt-2 font-serif text-2xl tabular-nums text-emerald-950">
            KES {Number(summary.totalSettled || 0).toLocaleString()}
          </dd>
          <p className="mt-1 text-xs text-emerald-900/70">Paid out to partners</p>
        </button>

        <div className="bg-[#CBE6FF] p-6">
          <dt className="text-xs font-medium text-sky-950/75">
            Rented Paybill Accrued
          </dt>
          <dd className="mt-2 font-serif text-2xl tabular-nums text-sky-950">
            KES {Number(summary.totalAccrued || 0).toLocaleString()}
          </dd>
          <p className="mt-1 text-xs text-sky-900/70">
            {accrued.length} vendor{accrued.length === 1 ? "" : "s"} accumulating
          </p>
        </div>
      </dl>

      {/* Filter & Search Bar */}
      <section className="overflow-hidden rounded-xl bg-[#FFFDF8] shadow-sm">
        <div className="flex flex-col gap-3 bg-[#FCEFD9] px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "ALL", label: `All (${payouts.length})` },
                { id: "PENDING", label: `Pending (${summary.pendingCount || 0})` },
                { id: "PAID", label: `Settled (${summary.settledCount || 0})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === tab.id
                    ? "bg-[#0D4A3E] text-white"
                    : "bg-white text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="relative block w-full sm:w-72">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search referrer, client, phone or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2 pl-8 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0D4A3E]"
            />
          </label>
        </div>

        {/* Payout list */}
        <div className="divide-y divide-slate-100">
          {filteredPayouts.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              {statusFilter === "PENDING"
                ? "No pending payouts right now."
                : statusFilter === "PAID"
                  ? "No settled payouts yet."
                  : "No payout records match your search."}
            </div>
          ) : (
            filteredPayouts.map((p: any) => {
              const isReferral = p.type === "REFERRAL";
              const st = String(p.status || "PENDING").toUpperCase();
              const badge = STATUS_BADGE[st] || STATUS_BADGE.PENDING;
              const isSettled = st === "PAID";
              const recipientName = p.recipientName || "Referrer";
              const referrerBusiness = p.referrerBusinessName || null;
              const destinationPhone = p.destinationPhone || null;
              const subscriberBusiness = isReferral
                ? p.subscriberBusinessName || p.businessName
                : null;
              const subscriberContact = isReferral
                ? p.subscriberContactName || null
                : null;
              const subscriberPhone = isReferral
                ? p.subscriberPhone || null
                : null;

              const isBusy =
                updateStatusMutation.isPending || markPaidMutation.isPending;

              return (
                <div
                  key={p.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5 hover:bg-slate-50/50 transition-colors"
                >
                  {/* Left: Who gets paid + contact info */}
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isReferral
                          ? "bg-indigo-50 text-indigo-600"
                          : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {isReferral ? <Star size={20} /> : <Banknote size={20} />}
                    </div>

                    <div className="min-w-0 space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-sm font-black text-slate-900 truncate">
                          {recipientName}
                        </h5>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            isReferral
                              ? "bg-indigo-100 text-indigo-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {isReferral ? "25% Referral Cut" : "Vendor Settlement"}
                        </span>
                        {isReferral && p.referrerCode && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            Code: {p.referrerCode}
                          </span>
                        )}
                        {referrerBusiness && referrerBusiness !== recipientName && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                            <Building2 size={12} className="text-slate-400" />
                            {referrerBusiness}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Payout Phone:
                        </span>
                        {destinationPhone ? (
                          <PhoneActions
                            phone={destinationPhone}
                            copied={copiedPhone === destinationPhone}
                            onCopy={() => copyToClipboard(destinationPhone)}
                          />
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[10px] font-bold border border-amber-200">
                            <AlertCircle size={12} /> No referrer phone recorded
                          </span>
                        )}
                      </div>

                      {isReferral && subscriberBusiness && (
                        <div className="p-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs space-y-1 max-w-xl">
                          <p className="font-bold text-slate-700 flex flex-wrap items-center gap-1.5">
                            <span className="text-slate-400 font-medium">
                              Referred Client:
                            </span>
                            <span className="font-black text-slate-900">
                              {subscriberBusiness}
                            </span>
                            {subscriberContact && (
                              <span className="text-slate-500 font-semibold">
                                ({subscriberContact})
                              </span>
                            )}
                            {subscriberPhone && (
                              <span className="text-slate-400 font-mono text-[11px]">
                                · {subscriberPhone}
                              </span>
                            )}
                          </p>
                          {p.clientPaidAmount != null && Number(p.clientPaidAmount) > 0 && (
                            <p className="text-[11px] font-semibold text-emerald-800">
                              Paid KES {Number(p.clientPaidAmount).toLocaleString()} → hlynk 75% (KES{" "}
                              {Number(p.hlynkShareAmount || 0).toLocaleString()}) · Referrer 25% (KES{" "}
                              {Number(p.amount).toLocaleString()})
                            </p>
                          )}
                          {p.message && (
                            <p className="text-[11px] text-slate-500">{p.message}</p>
                          )}
                        </div>
                      )}

                      {!isReferral && p.message && (
                        <p className="text-[11px] text-slate-500 font-medium">
                          {p.message}
                        </p>
                      )}

                      <p className="text-[10px] font-semibold text-slate-400 flex items-center gap-2">
                        <Clock size={11} />
                        Logged {formatDate(p.createdAt)}
                        {p.processedAt && isSettled && (
                          <span className="text-emerald-700">
                            · Settled {formatDate(p.processedAt)}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Right: Amount + status change actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-4 shrink-0 bg-slate-50/80 p-3 sm:px-5 rounded-xl border border-slate-100">
                    <div className="sm:text-right">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-0.5">
                        {isSettled ? "Settled Amount" : "Commission Due"}
                      </p>
                      <p className="text-xl font-black text-emerald-600 hl-mono">
                        KES {Number(p.amount).toLocaleString()}
                      </p>
                      {destinationPhone && (
                        <p className="text-[10px] font-mono text-slate-400">
                          To {destinationPhone}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isSettled ? (
                        <>
                          {destinationPhone && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                markPaidMutation.mutate({
                                  tenantId: p.tenantId,
                                  payoutId: p.id,
                                  disburse: true,
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D4A3E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0A3D33] transition-colors disabled:opacity-50"
                            >
                              <Smartphone size={13} /> Send via M-Pesa
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              updateStatusMutation.mutate({
                                payoutId: p.id,
                                status: "PAID",
                              })
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle2 size={13} /> Mark Settled
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            updateStatusMutation.mutate({
                              payoutId: p.id,
                              status: "PENDING",
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 transition-colors disabled:opacity-50"
                        >
                          <RotateCcw size={13} /> Reopen as Pending
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
