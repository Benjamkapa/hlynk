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
  User,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { formatDate } from "../../lib/utils/date";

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

export default function PayoutsManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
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
      queryClient.invalidateQueries({ queryKey: ["admin-payouts"] });
      queryClient.invalidateQueries({ queryKey: ["financial-stats"] });
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to process payout");
    },
  });

  const payouts = payoutData?.data?.payouts || [];
  const accrued = payoutData?.data?.accrued || [];
  const summary = payoutData?.data?.summary || { totalDue: 0, totalAccrued: 0 };

  const filteredPayouts = payouts.filter((p: any) => {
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

}
