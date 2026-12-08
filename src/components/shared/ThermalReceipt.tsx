import { Printer, Share2, Mail, MessageCircle, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { providersApi, salesApi } from '../../lib/api/providers'
import { getErrorMessage } from '../../lib/utils/error'

export interface ThermalReceiptProps {
  sale: any;
  autoPrint?: boolean;
  businessName?: string;
  logoUrl?: string;
}

export const thermalReceiptStyles = `
  .receipt-font { font-family: 'Share Tech Mono', 'Courier New', monospace; }
  .receipt-header { text-align: center; }
  .receipt-dashed { border-top: 1px dashed #999; margin: 8px 0; }
  @media print {
    @page { size: 80mm auto; margin: 0; }
    body * { visibility: hidden !important; }
    #thermal-receipt, #thermal-receipt * { visibility: visible !important; }
    #thermal-receipt {
      position: fixed !important;
      inset: 0 !important;
      width: 80mm !important;
      margin: 0 auto !important;
      padding: 0 !important;
      font-family: 'Share Tech Mono', 'Courier New', monospace !important;
      font-size: 11px !important;
      line-height: 1.5 !important;
      color: #000 !important;
      background: #fff !important;
    }
  }
`;

const getStatusLabel = (status: any) => {
  const s = Number(status);
  if (s === 0) return 'Paid (M-Pesa Verified)';
  if (s === 1) return 'Pay on Delivery';
  if (s === 2) return 'Awaiting STK PIN';
  if (s === 3) return 'Cancelled';
  if (s === 4) return 'Payment Failed';
  return 'Paid';
};

export default function ThermalReceipt({ sale, autoPrint = false, businessName, logoUrl }: ThermalReceiptProps) {
  const { data: profile } = useQuery({
    queryKey: ['my-profile'],
    queryFn: providersApi.getMyProfile,
    staleTime: 300_000,
    enabled: !sale?.logoUrl && !logoUrl,
  })

  const resolvedBusinessName =
    businessName ||
    sale?.businessName ||
    profile?.data?.businessName ||
    'Official Receipt'

  const resolvedLogoUrl =
    logoUrl ||
    sale?.logoUrl ||
    profile?.data?.operationalSettings?.logoUrl ||
    profile?.data?.photoUrl ||
    null

  const [showEmailBox, setShowEmailBox] = useState(false)
  const [shareEmail, setShareEmail] = useState<string>(sale?.customerEmail || '')
  const [sendingEmail, setSendingEmail] = useState(false)

  useEffect(() => {
    setShareEmail(sale?.customerEmail || '')
  }, [sale?.id, sale?.customerEmail])

  const subtotal = sale.items?.reduce((acc: number, item: any) => acc + Number(item.price) * item.quantity, 0) ?? Number(sale.totalAmount)

  useEffect(() => {
    if (autoPrint) {
      const timer = setTimeout(() => {
        window.print();
      }, 1000); // Small delay to ensure styles are applied
      return () => clearTimeout(timer);
    }
  }, [autoPrint]);

  const handlePrint = () => window.print()

  const buildShareText = () => {
    const receiptId = sale.id?.slice(-8).toUpperCase() || 'RECEIPT'
    const lines = (sale.items || []).map(
      (i: any) => `• ${i.name} x${i.quantity} — KES ${(Number(i.price) * i.quantity).toLocaleString()}`
    )
    return [
      `${resolvedBusinessName} — Receipt #${receiptId}`,
      `Date: ${new Date(sale.createdAt || Date.now()).toLocaleString()}`,
      `Customer: ${sale.customerName || 'Walk-in'}`,
      '',
      ...lines,
      '',
      `Total Paid: KES ${Number(sale.totalAmount).toLocaleString()} (${sale.paymentMethod || 'CASH'})`,
    ].join('\n')
  }

  const handleNativeShare = async () => {
    const text = buildShareText()
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${resolvedBusinessName} Receipt #${sale.id?.slice(-8).toUpperCase() || ''}`,
          text,
        })
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Receipt copied to clipboard')
    } catch {
      toast.error('Could not copy receipt')
    }
  }

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(buildShareText())
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer')
  }

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sale?.id) {
      toast.error('Save the sale online before emailing a receipt.')
      return
    }
    const trimmed = shareEmail.trim()
    if (!trimmed || !trimmed.includes('@')) {
      toast.error('Enter a valid email address')
      return
    }
    setSendingEmail(true)
    try {
      const res: any = await salesApi.shareReceiptEmail(sale.id, trimmed)
      toast.success(res?.message || `Receipt sent to ${trimmed}`)
      setShowEmailBox(false)
    } catch (err: any) {
      toast.error(getErrorMessage(err) || 'Failed to email receipt')
    } finally {
      setSendingEmail(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in slide-in-from-right-4 duration-500">
      <style>{thermalReceiptStyles}</style>

      {/* Paper receipt card */}
      <div
        id="thermal-receipt"
        className="receipt-font bg-white text-black shadow-2xl shadow-gray-400/30 relative"
        style={{
          width: '100%',
          maxWidth: 320,
          padding: '20px 18px 28px',
          fontSize: 11,
          lineHeight: 1.65,
          borderRadius: '2px 2px 0 0',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15), 0 1px 0 rgba(0,0,0,0.05)',
        }}
      >
        {/* Torn top edge */}
        <div style={{ position: 'absolute', top: -6, left: 0, right: 0, height: 6, background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'6\'%3E%3Cpath d=\'M0 6 Q5 0 10 6 Q15 0 20 6\' fill=\'%23fff\' stroke=\'%23e5e7eb\' stroke-width=\'1\'/%3E%3C/svg%3E") repeat-x bottom', }} />

        {/* Store header */}
        <div style={{ textAlign: 'center', marginBottom: 14, borderBottom: '1px dashed #999', paddingBottom: 12 }}>
          {resolvedLogoUrl && (
            <img
              src={resolvedLogoUrl}
              alt={resolvedBusinessName}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
              style={{
                height: 44,
                maxWidth: 140,
                objectFit: 'contain',
                margin: '0 auto 8px',
                display: 'block',
                borderRadius: 6,
              }}
            />
          )}
          <div style={{ fontWeight: 900, fontSize: 17, letterSpacing: '-0.02em', marginBottom: 2 }}>{resolvedBusinessName}</div>
          <div style={{ fontSize: 9, letterSpacing: '0.15em', color: '#555', marginTop: 4 }}>— OFFICIAL RECEIPT —</div>
        </div>

        {/* Meta row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#666', marginBottom: 10 }}>
          <div>
            <div style={{ color: '#999', fontSize: 8, letterSpacing: '0.1em' }}>RECEIPT</div>
            <div style={{ fontWeight: 'bold', color: '#000' }}>#{sale.id?.slice(-8).toUpperCase()}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#999', fontSize: 8, letterSpacing: '0.1em' }}>DATE</div>
            <div>{new Date(sale.createdAt || Date.now()).toLocaleDateString()}</div>
            <div>{new Date(sale.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#666', marginBottom: 12, paddingBottom: 10, borderBottom: '1px dashed #bbb' }}>
          <div>
            <div style={{ color: '#999', fontSize: 8, letterSpacing: '0.1em' }}>CUSTOMER</div>
            <div style={{ color: '#000', fontWeight: 'bold' }}>{sale.customerName || 'Walk-in'}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#999', fontSize: 8, letterSpacing: '0.1em' }}>SERVED BY</div>
            <div style={{ color: '#000' }}>{sale.user?.name || 'Operator'}</div>
          </div>
        </div>

        {/* Column headers */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#aaa', letterSpacing: '0.1em', marginBottom: 6 }}>
          <span style={{ flex: 1 }}>ITEM</span>
          <span style={{ width: 28, textAlign: 'center' }}>QTY</span>
          <span style={{ width: 48, textAlign: 'center' }}>PRICE</span>
          <span style={{ width: 52, textAlign: 'right' }}>TOTAL</span>
        </div>

        {/* Line items */}
        <div style={{ borderBottom: '1px dashed #bbb', paddingBottom: 10, marginBottom: 10 }}>
          {sale.items?.map((item: any, idx: number) => (
            <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginBottom: 4 }}>
              <span style={{ flex: 1, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', paddingRight: 4 }}>
                {item.name}
              </span>
              <span style={{ width: 28, textAlign: 'center', color: '#555' }}>{item.quantity}</span>
              <span style={{ width: 48, textAlign: 'center', color: '#555' }}>{Number(item.price).toLocaleString()}</span>
              <span style={{ width: 52, textAlign: 'right', fontWeight: 'bold' }}>
                {(Number(item.price) * item.quantity).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        {/* Totals block */}
        <div style={{ fontSize: 10, marginBottom: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', marginBottom: 3 }}>
            <span>NET TOTAL</span><span>KES {(subtotal / 1.16).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', marginBottom: 3 }}>
            <span>16.0% VAT</span><span>KES {(subtotal - (subtotal / 1.16)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#000', fontWeight: 'bold', borderTop: '0.5px solid #eee', paddingTop: 6, marginBottom: 6 }}>
            <span>SUBTOTAL</span><span>KES {subtotal.toLocaleString()}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', marginBottom: 6, alignItems: 'center' }}>
            <span>STATUS</span>
            <span style={{ 
              fontSize: 8, 
              padding: '2px 8px', 
              borderRadius: 4, 
              fontWeight: 900, 
              textTransform: 'uppercase',
              color: Number(sale.status) === 0 ? '#059669' : Number(sale.status) === 1 ? '#1D4ED8' : Number(sale.status) === 2 ? '#D97706' : '#DC2626',
              background: Number(sale.status) === 0 ? '#ECFDF5' : Number(sale.status) === 1 ? '#EFF6FF' : Number(sale.status) === 2 ? '#FFFBEB' : '#FEF2F2',
              border: `1px solid ${Number(sale.status) === 0 ? '#10B981' : Number(sale.status) === 1 ? '#60A5FA' : Number(sale.status) === 2 ? '#FBBF24' : '#F87171'}`
            }}>
              {getStatusLabel(sale.status)}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666', marginBottom: 6 }}>
            <span>METHOD</span>
            <span style={{ background: '#000', color: '#fff', padding: '0 6px', borderRadius: 2, fontSize: 8, letterSpacing: '0.1em' }}>
              {sale.paymentMethod}
            </span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 'bold',
            fontSize: 16,
            borderTop: '2px solid #000',
            paddingTop: 8,
            marginTop: 4,
          }}>
            <span>TOTAL DUE</span><span>KES {Number(sale.totalAmount).toLocaleString()}</span>
          </div>
        </div>

        {/* Footer */}
        <div style={{ borderTop: '1px dashed #bbb', paddingTop: 12, textAlign: 'center', fontSize: 9, color: '#888', lineHeight: 1.8 }}>
          <div style={{ fontSize: 8, letterSpacing: '0.15em', marginBottom: 4 }}>* * * THANK YOU * * *</div>
          <div>Please keep this receipt for your records.</div>
          <div style={{ marginTop: 8, fontSize: 8, letterSpacing: '0.05em', color: '#bbb' }}>
            {new Date(sale.createdAt || Date.now()).toLocaleString()}
          </div>
        </div>

        {/* Tear-off bottom edge */}
        <div style={{ position: 'absolute', bottom: -6, left: 0, right: 0, height: 6, background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'20\' height=\'6\'%3E%3Cpath d=\'M0 0 Q5 6 10 0 Q15 6 20 0\' fill=\'%23fff\' stroke=\'%23e5e7eb\' stroke-width=\'1\'/%3E%3C/svg%3E") repeat-x top', }} />
      </div>

      {/* Action buttons */}
      <div className="no-print w-full space-y-2.5" style={{ maxWidth: 320 }}>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="h-10 rounded-xl bg-[#FCEFD9] px-3 text-xs font-bold text-amber-950 flex items-center justify-center gap-1.5 hover:brightness-95 transition"
          >
            <Printer size={14} /> Print
          </button>
          <button
            type="button"
            onClick={handleNativeShare}
            className="h-10 rounded-xl bg-[#CBE6FF] px-3 text-xs font-bold text-sky-950 flex items-center justify-center gap-1.5 hover:brightness-95 transition"
          >
            <Share2 size={14} /> Share
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="h-10 rounded-xl bg-[#C8F3DC] px-3 text-xs font-bold text-emerald-950 flex items-center justify-center gap-1.5 hover:brightness-95 transition"
          >
            <MessageCircle size={14} /> WhatsApp
          </button>
          {sale?.id && (
            <button
              type="button"
              onClick={() => setShowEmailBox((v) => !v)}
              className="h-10 rounded-xl bg-[#FCE8B2] px-3 text-xs font-bold text-amber-950 flex items-center justify-center gap-1.5 hover:brightness-95 transition"
            >
              <Mail size={14} /> Email
            </button>
          )}
        </div>

        {showEmailBox && sale?.id && (
          <form onSubmit={handleSendEmail} className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#FFFDF8] p-1.5 shadow-xs">
            <input
              type="email"
              required
              value={shareEmail}
              onChange={(e) => setShareEmail(e.target.value)}
              placeholder="customer@email.com"
              className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 text-xs text-slate-800 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={sendingEmail}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#0D4A3E] px-3 text-xs font-semibold text-white hover:bg-[#09382F] disabled:opacity-50"
            >
              <Send size={12} />
              {sendingEmail ? 'Sending...' : 'Send'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
