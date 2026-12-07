import { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../lib/api/providers'
import { notify } from '../../lib/notify'
import { getErrorMessage } from '../../lib/utils/error'
import { Search, ArrowUpRight, Calendar, CheckCircle2, Clock, XCircle, Sparkles, X, Smartphone, RefreshCcw } from 'lucide-react'
import Pagination from '../../components/shared/Pagination'
import InlineLoader, { ButtonLoader } from '../../components/shared/InlineLoader'
import { AdminStats } from '../../lib/types/api'

const planLabel = (plan?: string) => {
  const code = String(plan || '').toUpperCase()
  if (code === 'MAX') return 'Business Pro'
  if (code === 'PLUS' || code === 'LITE') return 'Starter'
  if (code === 'TRIAL') return 'Free Trial'
  return code || 'Starter'
}

const STATUS_STYLE: Record<string, { label: string; text: string; dot: string }> = {
  ACTIVE: { label: 'Active (Paid)', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  TRIAL: { label: 'Trial', text: 'text-blue-700', dot: 'bg-blue-500' },
  EXPIRED: { label: 'Expired', text: 'text-red-600', dot: 'bg-red-500' },
  SUSPENDED: { label: 'Suspended', text: 'text-amber-700', dot: 'bg-amber-500' },
}

const statusStyle = (status: string) =>
  STATUS_STYLE[status] || { label: status || 'Unknown', text: 'text-slate-600', dot: 'bg-slate-400' }

const expiry = (s: any) =>
  s.status === 'TRIAL'
    ? (s.trialEndDate ? new Date(s.trialEndDate).toLocaleDateString() : 'N/A')
    : s.endDate
      ? new Date(s.endDate).toLocaleDateString()
      : 'Lifetime'

const remainingBadge = (s: any) => {
  if (s.status !== 'TRIAL' && !s.endDate) return { text: 'Lifetime', cls: 'bg-emerald-50 text-emerald-700' }
  const d = s.daysRemaining
  if (d == null) return null
  if (d < 0) return { text: `Expired ${Math.abs(d)}d ago`, cls: 'bg-red-50 text-red-700' }
  if (d === 0) return { text: 'Expires today', cls: 'bg-red-50 text-red-700' }
  if (d <= 5) return { text: `${d}d left`, cls: 'bg-amber-50 text-amber-800' }
  return { text: `${d}d left`, cls: 'bg-emerald-50 text-emerald-700' }
}

const DURATION_PRESETS = [
  { label: 'Keep date', days: '' },
  { label: '+14 days', days: '14' },
  { label: '+30 days (1 mo)', days: '30' },
  { label: '+90 days (3 mo)', days: '90' },
  { label: '+180 days (6 mo)', days: '180' },
  { label: '+365 days (1 yr)', days: '365' },
]

const selectCls =
  'rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0D4A3E]'

export default function SubscriptionsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(() => searchParams.get('status') || '')
  const [planName, setPlanName] = useState('')
  const [page, setPage] = useState(1)

  // Manage Package & Billing Modal State
  const [managingSub, setManagingSub] = useState<any | null>(null)
  const [formPlan, setFormPlan] = useState<'PLUS' | 'MAX' | 'TRIAL'>('MAX')
  const [formDays, setFormDays] = useState<string>('30')
  const [formExactDate, setFormExactDate] = useState<string>('')
  const [formMode, setFormMode] = useState<'EXTEND' | 'SET_FROM_TODAY'>('EXTEND')
  const [formRate, setFormRate] = useState<string>('')
  const [formNote, setFormNote] = useState<string>('')
  const [formRecordPayment, setFormRecordPayment] = useState<boolean>(false)
  const [formPayAmount, setFormPayAmount] = useState<string>('')
  const [formPayMethod, setFormPayMethod] = useState<string>('M-Pesa Paybill/Till')
  const [formPayReceipt, setFormPayReceipt] = useState<string>('')

  // Approve Pending Payment Modal State
  const [approvingPayment, setApprovingPayment] = useState<any | null>(null)
  const [approvePlan, setApprovePlan] = useState<'PLUS' | 'MAX'>('MAX')
  const [approveDays, setApproveDays] = useState<string>('30')
  const [approveAmount, setApproveAmount] = useState<string>('')
  const [approveRate, setApproveRate] = useState<string>('')

  // Admin Send STK Prompt Modal State
  const [stkSub, setStkSub] = useState<any | null>(null)
  const [stkPhone, setStkPhone] = useState<string>('')
  const [stkAmount, setStkAmount] = useState<string>('')
  const [stkPlan, setStkPlan] = useState<'PLUS' | 'MAX'>('MAX')
  const [stkDays, setStkDays] = useState<string>('30')
  const [stkSaveRate, setStkSaveRate] = useState<boolean>(true)
  const [stkWaitingPaymentId, setStkWaitingPaymentId] = useState<string | null>(null)
  const [stkStatusNote, setStkStatusNote] = useState<string | null>(null)

  const queryClient = useQueryClient()

  useEffect(() => {
    const urlStatus = searchParams.get('status') || ''
    if (urlStatus !== status) {
      setStatus(urlStatus)
      setPage(1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  const { data: rawStats, error: statsError } = useQuery<any>({
    queryKey: ['admin-stats'],
    queryFn: () => adminApi.getStats(),
  })

  const { data: subsRes, isLoading, error: subsError } = useQuery<any>({
    queryKey: ['admin-subscriptions', search, status, planName, page],
    queryFn: () => adminApi.getSubscriptions({ search, status, planName, page, limit: 10 }),
  })

  const { data: pendingRes } = useQuery<any>({
    queryKey: ['admin-pending-sub-payments'],
    queryFn: () => adminApi.getPendingSubscriptionPayments(),
  })

  useEffect(() => {
    if (statsError || subsError) notify('Error', 'Failed to load subscription data')
  }, [statsError, subsError])

  const stats: AdminStats = rawStats?.data || rawStats
  const subscriptions = subsRes?.data?.items || []
  const pagination = subsRes?.data?.pagination || { total: 0, pages: 1 }
  const pendingPayments: any[] = pendingRes?.data || []

  const openManageModal = (sub: any) => {
    const initialPlan = sub.status === 'TRIAL'
      ? 'TRIAL'
      : sub.planName === 'PLUS'
        ? 'PLUS'
        : 'MAX'
    setManagingSub(sub)
    setFormPlan(initialPlan)
    setFormDays('30')
    setFormExactDate('')
    setFormMode('EXTEND')
    setFormRate(sub.customMonthlyPrice != null ? String(sub.customMonthlyPrice) : '')
    setFormNote(sub.billingNote || '')
    setFormRecordPayment(false)
    setFormPayAmount(sub.customMonthlyPrice != null ? String(sub.customMonthlyPrice) : '')
    setFormPayMethod('M-Pesa Paybill/Till')
    setFormPayReceipt('')
  }

  const openApproveModal = (p: any) => {
    setApprovingPayment(p)
    setApprovePlan(String(p.plan).toUpperCase() === 'PLUS' ? 'PLUS' : 'MAX')
    setApproveDays(String(p.daysToReward || 30))
    setApproveAmount(p.amount > 0 ? String(p.amount) : '')
    setApproveRate(p.customMonthlyPrice != null ? String(p.customMonthlyPrice) : '')
  }

  const manageMutation = useMutation({
    mutationFn: (payload: any) => adminApi.upgradePlan(payload.tenantId, payload.body),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      notify('Success', res?.message || 'Package updated and business notified')
      setManagingSub(null)
    },
    onError: (err) => {
      notify('Error', getErrorMessage(err) || 'Failed to update subscription')
    },
  })

  const approveMutation = useMutation({
    mutationFn: (p: { paymentId: string; body: any }) =>
      adminApi.approveSubscriptionPayment(p.paymentId, p.body),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-sub-payments'] })
      queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      notify('Verified', res?.message || 'Payment approved & package activated')
      setApprovingPayment(null)
    },
    onError: (err) => {
      notify('Error', getErrorMessage(err) || 'Failed to approve payment')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason?: string }) =>
      adminApi.rejectSubscriptionPayment(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-pending-sub-payments'] })
      notify('Declined', 'Pending submission declined')
    },
    onError: (err) => {
      notify('Error', getErrorMessage(err) || 'Failed to decline payment')
    },
  })

  const openStkModal = (sub: any) => {
    setStkSub(sub)
    setStkPhone(sub.tenant?.phone || '')
    setStkAmount(sub.customMonthlyPrice != null && sub.customMonthlyPrice > 0 ? String(sub.customMonthlyPrice) : '')
    setStkPlan(String(sub.planName).toUpperCase() === 'PLUS' ? 'PLUS' : 'MAX')
    setStkDays('30')
    setStkSaveRate(!(sub.customMonthlyPrice != null && sub.customMonthlyPrice > 0))
    setStkWaitingPaymentId(null)
    setStkStatusNote(null)
  }

  const stkMutation = useMutation({
    mutationFn: ({ tenantId, body }: { tenantId: string; body: any }) =>
      adminApi.sendSubscriptionStkPrompt(tenantId, body),
    onSuccess: (res) => {
      notify('STK Prompt Sent', res?.message || 'Waiting for M-Pesa PIN confirmation')
      setStkWaitingPaymentId(res?.data?.paymentId || null)
      setStkStatusNote(`Prompt sent to ${res?.data?.phone || stkPhone} for KES ${Number(res?.data?.amount || stkAmount).toLocaleString()}. Waiting for client PIN...`)
    },
    onError: (err) => {
      notify('STK Failed', getErrorMessage(err) || 'Failed to send STK prompt')
    },
  })

  const verifyAdminStkMutation = useMutation({
    mutationFn: (paymentId: string) => adminApi.verifyAdminSubscriptionPayment(paymentId),
    onSuccess: (res) => {
      const p = res?.data
      if (p?.status === 0) {
        notify('Payment Confirmed', 'M-Pesa payment received and package activated!')
        setStkWaitingPaymentId(null)
        setStkSub(null)
        queryClient.invalidateQueries({ queryKey: ['admin-subscriptions'] })
        queryClient.invalidateQueries({ queryKey: ['admin-stats'] })
      } else if (p?.status === 3 || p?.status === 1 || p?.status === 4) {
        setStkWaitingPaymentId(null)
        setStkStatusNote(p?.message || 'Transaction was cancelled or failed on M-Pesa.')
        notify('Payment Not Completed', p?.message || 'Transaction cancelled or failed')
      } else {
        setStkStatusNote(p?.message || 'Still awaiting PIN entry on client phone...')
      }
    },
    onError: (err) => {
      setStkStatusNote(getErrorMessage(err))
    },
  })

  useEffect(() => {
    if (!stkWaitingPaymentId) return
    let stopped = false
    let interval: ReturnType<typeof setInterval> | null = null
    // Give the user ~8s to receive & enter PIN before first status poll; poll every 10s to avoid Daraja 429 rate limits
    const initialDelay = setTimeout(() => {
      if (stopped) return
      if (!verifyAdminStkMutation.isPending) {
        verifyAdminStkMutation.mutate(stkWaitingPaymentId)
      }
      interval = setInterval(() => {
        if (!stopped && !verifyAdminStkMutation.isPending) {
          verifyAdminStkMutation.mutate(stkWaitingPaymentId)
        }
      }, 10000)
    }, 8000)
    const timeout = setTimeout(() => {
      stopped = true
      if (interval) clearInterval(interval)
    }, 70000)
    return () => {
      stopped = true
      clearTimeout(initialDelay)
      if (interval) clearInterval(interval)
      clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stkWaitingPaymentId])

  const previewEndDate = useMemo(() => {
    if (!managingSub) return null
    if (formExactDate) {
      const d = new Date(formExactDate)
      return isNaN(d.getTime()) ? null : d
    }
    const daysNum = Number(formDays)
    const now = new Date()
    if (!formDays || isNaN(daysNum)) {
      const existing = managingSub.status === 'TRIAL' ? managingSub.trialEndDate : managingSub.endDate
      return existing ? new Date(existing) : new Date(now.getTime() + 30 * 86_400_000)
    }
    const existing = managingSub.status === 'TRIAL' ? managingSub.trialEndDate : managingSub.endDate
    const existingDt = existing ? new Date(existing) : null
    const base =
      formMode === 'SET_FROM_TODAY'
        ? now
        : existingDt && !isNaN(existingDt.getTime()) && existingDt > now
          ? existingDt
          : now
    const res = new Date(base)
    res.setDate(res.getDate() + daysNum)
    return res
  }, [managingSub, formExactDate, formDays, formMode])

  const handleFilterChange = (setter: any, val: string) => {
    setter(val)
    setPage(1)
  }

  const isFiltered = !!(search || status || planName)
  const o: any = stats?.overview

  return (
    <div className="w-full space-y-8 pt-2 animate-in fade-in duration-500">
      {/* Header */}
      <header className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-block rounded-full bg-[#C8F3DC] px-3 py-0.5 text-xs font-semibold text-emerald-900">
            {o?.payingProviders || 0} paying businesses
          </p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight text-slate-900">Subscriptions</h1>
        </div>
        <Link
          to="/admin/businesses"
          className="inline-flex items-center gap-1 self-start rounded-full bg-[#CBE6FF] px-3.5 py-1.5 text-xs font-semibold text-sky-950 transition-colors hover:brightness-95 sm:self-auto"
        >
          View all {o?.totalProviders || 0} businesses <ArrowUpRight size={13} />
        </Link>
      </header>

      {/* Figures */}
      <dl className="grid grid-cols-1 sm:grid-cols-3 overflow-hidden rounded-xl bg-[#FFFDF8] shadow-sm">
        <button
          type="button"
          onClick={() => {
            setStatus('ACTIVE')
            setSearchParams({ status: 'ACTIVE' })
            setPage(1)
          }}
          className="group bg-[#C8F3DC] p-6 text-left transition-all hover:brightness-95 sm:p-8"
        >
          <dt className="flex items-center justify-between text-sm text-emerald-950/75">
            <span>Active (paid) subscriptions</span>
            <ArrowUpRight size={15} className="text-emerald-900/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </dt>
          <dd className="mt-2 font-serif text-3xl tabular-nums tracking-tight text-emerald-950">
            {o?.payingProviders || 0}
          </dd>
          <p className="mt-1 text-xs text-emerald-950/70">Click to list businesses past trial</p>
        </button>

        <Link
          to="/admin/financials"
          className="group block bg-[#FCE8B2] p-6 transition-all hover:brightness-95 sm:p-8"
        >
          <dt className="flex items-center justify-between text-sm text-amber-950/75">
            <span>Monthly revenue</span>
            <ArrowUpRight size={15} className="text-amber-900/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </dt>
          <dd className="mt-2 font-serif text-3xl tabular-nums tracking-tight text-amber-950">
            KES {Number(o?.revenueThisMonth || 0).toLocaleString()}
          </dd>
          <p className="mt-1 text-xs text-amber-950/70">View financial breakdown</p>
        </Link>

        <button
          type="button"
          onClick={() => {
            setStatus('ACTIVE')
            setSearchParams({ status: 'ACTIVE' })
            setPage(1)
          }}
          className="group bg-[#FFDCCB] p-6 text-left transition-all hover:brightness-95 sm:p-8"
        >
          <dt className="flex items-center justify-between text-sm text-rose-950/75">
            <span>Expiring in the next 14 days</span>
            <ArrowUpRight size={15} className="text-rose-900/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </dt>
          <dd className="mt-2 font-serif text-3xl tabular-nums tracking-tight text-rose-950">
            {o?.expiringSoon || 0}
          </dd>
          <p className="mt-1 text-xs text-rose-950/70">View active plans</p>
        </button>
      </dl>

      {/* Pending Manual Payment Verifications */}
      {pendingPayments.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-amber-200 bg-[#FFFDF8] shadow-sm">
          <div className="flex items-center justify-between bg-[#FCE8B2] px-6 py-3.5">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-amber-950" />
              <h2 className="text-sm font-semibold text-amber-950">
                Pending Payment Verifications ({pendingPayments.length})
              </h2>
            </div>
            <span className="text-xs text-amber-900/80">
              Submitted by businesses for instant package activation
            </span>
          </div>
          <div className="divide-y divide-amber-100">
            {pendingPayments.map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">{p.businessName}</span>
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-[#0D4A3E] hl-mono">
                      {p.mpesaReceipt || p.reference}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {planLabel(p.plan)} · +{p.daysToReward} days
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {p.amount > 0 ? `KES ${Number(p.amount).toLocaleString()} · ` : 'Amount open to verify · '}
                    {p.phone} · Submitted {new Date(p.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openApproveModal(p)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D4A3E] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0A3D33]"
                  >
                    <CheckCircle2 size={14} /> Verify &amp; Activate
                  </button>
                  <button
                    type="button"
                    disabled={rejectMutation.isPending}
                    onClick={() => rejectMutation.mutate({ paymentId: p.id })}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
                  >
                    <XCircle size={14} /> Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Registry */}
      <section className="overflow-hidden rounded-xl bg-[#FFFDF8] shadow-sm">
        <div className="flex flex-col gap-3 bg-[#FCEFD9] px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            {status === 'ACTIVE' ? 'Paid businesses (past trial)' : 'All subscriptions'}
          </h2>
          <div className="flex flex-wrap gap-2">
            <label className="relative block w-full sm:w-64">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by business name"
                value={search}
                onChange={(e) => handleFilterChange(setSearch, e.target.value)}
                className="w-full rounded border border-slate-300 bg-white py-2 pl-8 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-[#0D4A3E]"
              />
            </label>
            <select
              value={status}
              onChange={(e) => {
                const val = e.target.value
                handleFilterChange(setStatus, val)
                setSearchParams(val ? { status: val } : {})
              }}
              className={selectCls}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active (Paid)</option>
              <option value="TRIAL">Trial</option>
              <option value="EXPIRED">Expired</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
            <select value={planName} onChange={(e) => handleFilterChange(setPlanName, e.target.value)} className={selectCls}>
              <option value="">All plans</option>
              <option value="PLUS">Starter (PLUS)</option>
              <option value="MAX">Business Pro (MAX)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="px-6 py-3 font-medium">Business</th>
                <th className="px-6 py-3 font-medium">Reference</th>
                <th className="px-6 py-3 font-medium">Plan &amp; Rate</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Expires</th>
                <th className="px-6 py-3 text-right font-medium">Manage package</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <InlineLoader message="Loading subscriptions..." />
                  </td>
                </tr>
              ) : subscriptions.length > 0 ? (
                subscriptions.map((s: any) => {
                  const st = statusStyle(s.status)
                  const rem = remainingBadge(s)
                  const name = s.tenant?.businessName || 'Unknown business'
                  return (
                    <tr key={s.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-slate-100 text-sm font-semibold text-slate-600">
                            {name.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900">{name}</p>
                            <p className="truncate text-xs text-slate-400">
                              {s.tenant?.email || s.tenant?.phone || (s.tenant?.slug ? `/${s.tenant.slug}` : '')}
                              {s.tenant?.email && s.tenant?.phone ? ` · ${s.tenant.phone}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-400 hl-mono">{s.id.slice(-8).toUpperCase()}</td>
                      <td className="px-6 py-3.5">
                        <p className="text-sm font-medium text-slate-800">{planLabel(s.planName)}</p>
                        <p className="text-xs text-slate-400">
                          {s.customMonthlyPrice != null && s.customMonthlyPrice > 0
                            ? `KES ${Number(s.customMonthlyPrice).toLocaleString()}/mo agreed`
                            : 'Tailored quote'}
                        </p>
                      </td>
                      <td className="px-6 py-3.5">
                        <span className={`inline-flex items-center gap-2 text-sm ${st.text}`}>
                          <span className={`h-2 w-2 rounded-full ${st.dot}`} />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <p className="text-sm tabular-nums text-slate-700">{expiry(s)}</p>
                        {rem && (
                          <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${rem.cls}`}>
                            {rem.text}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openStkModal(s)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#0D4A3E]/25 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-[#0D4A3E] transition-colors hover:bg-[#C8F3DC]"
                          >
                            <Smartphone size={13} /> Send STK
                          </button>
                          <button
                            type="button"
                            onClick={() => openManageModal(s)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D4A3E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0A3D33]"
                          >
                            <Calendar size={13} /> Activate / Extend
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-sm text-slate-400">
                    {isFiltered ? 'No subscriptions match these filters.' : 'No subscriptions yet.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3 text-xs text-slate-500">
          <span>
            {pagination.total} {pagination.total === 1 ? 'subscription' : 'subscriptions'}
          </span>
          {isFiltered && (
            <button
              onClick={() => {
                setSearch('')
                setStatus('')
                setPlanName('')
                setSearchParams({})
                setPage(1)
              }}
              className="font-medium text-[#0D4A3E] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {pagination.pages > 1 && (
          <div className="border-t border-slate-200 px-6 py-4">
            <Pagination
              page={page}
              pages={pagination.pages}
              total={pagination.total}
              onPageChange={setPage}
              label="Subscription"
            />
          </div>
        )}
      </section>

      {/* Manage Package, Duration & Agreed Rate Modal */}
      {managingSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D4A3E]">
                  Manage package &amp; billing
                </p>
                <h3 className="mt-1 font-serif text-2xl text-slate-900">
                  {managingSub.tenant?.businessName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Current: {managingSub.status} · {planLabel(managingSub.planName)} · Expires {expiry(managingSub)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManagingSub(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                const body: any = {
                  plan: formPlan,
                  mode: formPlan === 'TRIAL' ? 'TRIAL' : formMode,
                  customMonthlyPrice: formRate.trim() === '' ? null : Number(formRate),
                  billingNote: formNote.trim() || null,
                }
                if (formExactDate) {
                  body.exactEndDate = formExactDate
                } else if (formDays.trim() !== '') {
                  body.days = Number(formDays)
                }
                if (formRecordPayment && Number(formPayAmount) > 0 && formPlan !== 'TRIAL') {
                  body.recordPayment = {
                    amount: Number(formPayAmount),
                    method: formPayMethod,
                    receipt: formPayReceipt.trim() || undefined,
                  }
                }
                manageMutation.mutate({ tenantId: managingSub.tenantId, body })
              }}
              className="space-y-5"
            >
              {/* Tier selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Package tier</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'PLUS', label: 'Starter (PLUS)' },
                    { id: 'MAX', label: 'Business Pro (MAX)' },
                    { id: 'TRIAL', label: 'Free Trial' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormPlan(opt.id as any)}
                      className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        formPlan === opt.id
                          ? 'border-[#0D4A3E] bg-[#C8F3DC]/60 text-[#0D4A3E]'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration selector */}
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Duration &amp; expiry</label>
                  <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setFormMode('EXTEND')}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        formMode === 'EXTEND' ? 'bg-[#0D4A3E] text-white' : 'text-slate-500'
                      }`}
                    >
                      Stack on remaining
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormMode('SET_FROM_TODAY')}
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        formMode === 'SET_FROM_TODAY' ? 'bg-[#0D4A3E] text-white' : 'text-slate-500'
                      }`}
                    >
                      Start from today
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {DURATION_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setFormExactDate('')
                        setFormDays(preset.days)
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                        !formExactDate && formDays === preset.days
                          ? 'border-[#0D4A3E] bg-[#0D4A3E] text-white'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Custom days (+/-)</label>
                    <input
                      type="number"
                      placeholder="e.g. 30"
                      value={formDays}
                      onChange={(e) => {
                        setFormExactDate('')
                        setFormDays(e.target.value)
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Or exact expiry date</label>
                    <input
                      type="date"
                      value={formExactDate}
                      onChange={(e) => setFormExactDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                    />
                  </div>
                </div>

                {previewEndDate && (
                  <p className="text-xs font-medium text-[#0D4A3E]">
                    Resulting expiry: <span className="font-semibold">{previewEndDate.toDateString()}</span>
                  </p>
                )}
              </div>

              {/* Custom / Agreed Rate */}
              <div className="space-y-2.5 rounded-xl border border-amber-100 bg-[#FCEFD9]/50 p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                    <Sparkles size={13} /> Agreed monthly rate (KES)
                  </label>
                  <button
                    type="button"
                    onClick={() => setFormRate('')}
                    className="text-[11px] font-medium text-amber-900 hover:underline"
                  >
                    Clear (Tailored quote)
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min="0"
                    placeholder="Blank = Tailored (contact team)"
                    value={formRate}
                    onChange={(e) => setFormRate(e.target.value)}
                    className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                  />
                  <input
                    type="text"
                    placeholder="Billing note (optional)"
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                  />
                </div>
                <p className="text-[11px] text-amber-900/75">
                  When a rate is entered (e.g. 30000), that business can renew directly via M-Pesa STK Push at their agreed rate. Leave blank to always route them to your team.
                </p>
              </div>

              {/* Optional Payment Record */}
              {formPlan !== 'TRIAL' && (
                <div className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formRecordPayment}
                      onChange={(e) => setFormRecordPayment(e.target.checked)}
                      className="rounded border-slate-300 text-[#0D4A3E]"
                    />
                    Also record a payment received right now (updates revenue &amp; referral payouts)
                  </label>

                  {formRecordPayment && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <input
                        type="number"
                        min="1"
                        placeholder="Amount (KES)"
                        value={formPayAmount}
                        onChange={(e) => setFormPayAmount(e.target.value)}
                        required={formRecordPayment}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                      />
                      <select
                        value={formPayMethod}
                        onChange={(e) => setFormPayMethod(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                      >
                        <option value="M-Pesa Paybill/Till">M-Pesa Paybill/Till</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Cash">Cash</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Receipt / Ref (optional)"
                        value={formPayReceipt}
                        onChange={(e) => setFormPayReceipt(e.target.value.toUpperCase())}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase outline-none focus:border-[#0D4A3E]"
                      />
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setManagingSub(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={manageMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0D4A3E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0A3D33] disabled:opacity-60"
                >
                  {manageMutation.isPending && <ButtonLoader size={14} />}
                  Save &amp; Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verify & Approve Pending Manual Payment Modal */}
      {approvingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-serif text-xl text-slate-900">Verify &amp; Activate Payment</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {approvingPayment.businessName} · Receipt{' '}
                  <span className="font-mono font-semibold text-[#0D4A3E]">
                    {approvingPayment.mpesaReceipt || approvingPayment.reference}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApprovingPayment(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                approveMutation.mutate({
                  paymentId: approvingPayment.id,
                  body: {
                    plan: approvePlan,
                    days: Number(approveDays) || 30,
                    amount: approveAmount !== '' ? Number(approveAmount) : undefined,
                    customMonthlyPrice: approveRate !== '' ? Number(approveRate) : undefined,
                  },
                })
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Package to activate</label>
                <select
                  value={approvePlan}
                  onChange={(e) => setApprovePlan(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                >
                  <option value="PLUS">Starter (PLUS)</option>
                  <option value="MAX">Business Pro (MAX)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Days to add</label>
                  <input
                    type="number"
                    min="1"
                    value={approveDays}
                    onChange={(e) => setApproveDays(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmed amount (KES)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 30000"
                    value={approveAmount}
                    onChange={(e) => setApproveAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Save agreed monthly rate (optional)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="Leave unchanged or set e.g. 30000"
                  value={approveRate}
                  onChange={(e) => setApproveRate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApprovingPayment(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={approveMutation.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0D4A3E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3D33] disabled:opacity-60"
                >
                  {approveMutation.isPending && <ButtonLoader size={14} />}
                  Confirm &amp; Activate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Send M-Pesa STK Prompt Modal */}
      {stkSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0D4A3E]">
                  M-Pesa STK Prompt
                </p>
                <h3 className="mt-1 font-serif text-xl text-slate-900">
                  {stkSub.tenant?.businessName}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Send a payment prompt directly to the client&apos;s M-Pesa phone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setStkWaitingPaymentId(null)
                  setStkSub(null)
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            {stkWaitingPaymentId ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#0D4A3E]">
                    <ButtonLoader size={16} />
                    Awaiting Client M-Pesa PIN...
                  </div>
                  <p className="text-xs text-slate-600">{stkStatusNote}</p>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => verifyAdminStkMutation.mutate(stkWaitingPaymentId)}
                    disabled={verifyAdminStkMutation.isPending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D4A3E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A3D33] disabled:opacity-60"
                  >
                    <RefreshCcw size={13} /> Check Status Now
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStkWaitingPaymentId(null)
                      setStkSub(null)
                    }}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  stkMutation.mutate({
                    tenantId: stkSub.tenantId,
                    body: {
                      phone: stkPhone.trim(),
                      amount: Number(stkAmount),
                      plan: stkPlan,
                      days: Number(stkDays) || 30,
                      saveAgreedRate: stkSaveRate,
                    },
                  })
                }}
                className="space-y-3.5"
              >
                {stkStatusNote && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                    {stkStatusNote}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Associated phone number
                  </label>
                  <input
                    type="tel"
                    placeholder="07XX XXX XXX"
                    value={stkPhone}
                    onChange={(e) => setStkPhone(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Agreed amount (KES)
                    </label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 30000"
                      value={stkAmount}
                      onChange={(e) => setStkAmount(e.target.value)}
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Package
                    </label>
                    <select
                      value={stkPlan}
                      onChange={(e) => setStkPlan(e.target.value as any)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                    >
                      <option value="PLUS">Starter (PLUS)</option>
                      <option value="MAX">Business Pro (MAX)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Active days to grant upon payment
                  </label>
                  <select
                    value={stkDays}
                    onChange={(e) => setStkDays(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0D4A3E]"
                  >
                    <option value="30">30 days (1 month)</option>
                    <option value="90">90 days (3 months)</option>
                    <option value="180">180 days (6 months)</option>
                    <option value="365">365 days (1 year)</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={stkSaveRate}
                    onChange={(e) => setStkSaveRate(e.target.checked)}
                    className="rounded border-slate-300 text-[#0D4A3E]"
                  />
                  Save as agreed monthly rate (enables direct pay in client portal)
                </label>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStkSub(null)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={stkMutation.isPending}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0D4A3E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3D33] disabled:opacity-60"
                  >
                    {stkMutation.isPending && <ButtonLoader size={14} />}
                    Send STK Prompt
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}