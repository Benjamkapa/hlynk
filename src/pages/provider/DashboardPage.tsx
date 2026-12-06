import { useEffect, useMemo, useState } from 'react'
import {
  Zap, Users, Package,
  TrendingUp, ArrowUpRight,
  DollarSign, PieChart, Wallet, ChevronUp, ChevronDown
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import { useQuery } from '@tanstack/react-query'
import { providersApi, salesApi } from '../../lib/api/providers'
import { toast } from 'sonner'
import { Link, Navigate } from 'react-router-dom'
import { getErrorMessage } from '../../lib/utils/error'
import FeatureGate from '../../components/shared/FeatureGate'
import { useAuth } from '../../lib/auth/AuthContext'
import { ProviderStats, PaginatedResponse } from '../../lib/types/api'

export default function DashboardPage() {
  const { user } = useAuth()

  const userModules = useMemo(() => {
    let mods: string[] = [];
    if (Array.isArray(user?.activeModules)) mods = user.activeModules;
    else if (typeof user?.activeModules === 'string') {
      try { mods = JSON.parse(user.activeModules); } catch (_) {}
    }
    if (!mods.length) mods = ['POS'];
    return mods;
  }, [user]);

  if (userModules.includes('HOSPITALITY') && !userModules.includes('POS')) {
    return <Navigate to="/dashboard/hospitality" replace />;
  }

  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery<ProviderStats>({
    queryKey: ['provider-stats'],
    queryFn: providersApi.getStats,
    refetchInterval: 60_000
  })

  const { data: profile } = useQuery({
    queryKey: ['my-profile'],
    queryFn: providersApi.getMyProfile,
    staleTime: 1000 * 60 * 30
  })

  const threshold = profile?.data?.operationalSettings?.lowStockThreshold || 5;

  const { data: salesResponse, isLoading: salesLoading, error: salesError } = useQuery<PaginatedResponse<any>>({
    queryKey: ['recent-sales'],
    queryFn: () => salesApi.list({ limit: 5 }),
    refetchInterval: 60_000
  })

  const recentSales = salesResponse?.items || []

  useEffect(() => {
    if (statsError) toast.error(getErrorMessage(statsError))
    if (salesError) toast.error(getErrorMessage(salesError))
  }, [statsError, salesError])

  const salesData = stats?.salesChart && stats.salesChart.length > 0
    ? stats.salesChart
    : Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          name: d.toLocaleDateString('en-US', { weekday: 'short' }),
          sales: 0,
          profit: 0
        };
      });

  if (statsLoading || salesLoading) return (
    <div className="space-y-8 pt-4 animate-pulse">
      <div>
        <div className="h-6 w-36 bg-slate-200 rounded" />
        <div className="h-4 w-48 bg-slate-200 rounded mt-1" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-28 bg-slate-200 rounded-2xl" />
        <div className="h-28 bg-slate-200 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-72 bg-slate-200 rounded-2xl" />
        <div className="h-72 bg-slate-200 rounded-2xl" />
      </div>
    </div>
  )

  const net = stats?.mtdNetProfit ?? 0;
  const netIsPositive = net >= 0;

  return (
    <div className="space-y-8 pt-4">

      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Business pulse</h1>
        <p className="text-gray-400 text-sm mt-0.5">Store performance overview</p>
      </div>

      {/* KPI overview — show 2 primary cells; rest collapse behind toggle */}
      <KpiStrip stats={stats} threshold={threshold} net={net} netIsPositive={netIsPositive} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="xl:col-span-2 bg-[#FFFDF8] rounded-xl shadow-sm overflow-hidden">
          <div className="flex justify-between items-center bg-[#FCEFD9] px-6 py-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Revenue trajectory</h3>
              <p className="text-xs text-gray-500 mt-0.5">Last 7 days</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#fbb905ff]" />
                <span className="text-xs font-medium text-gray-600">Sales</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#0D4A3E]" />
                <span className="text-xs font-medium text-gray-600">Profit</span>
              </div>
            </div>
          </div>

          <div className="p-6 h-[240px] lg:h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={100}>
              <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#111827" stopOpacity={0.06}/>
                    <stop offset="95%" stopColor="#111827" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D4A3E" stopOpacity={0.08}/>
                    <stop offset="95%" stopColor="#0D4A3E" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#F9FAFB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9CA3AF' }} dy={10} />
                <YAxis hide={true} />
                <Tooltip
                  cursor={{ stroke: '#F3F4F6', strokeWidth: 1 }}
                  contentStyle={{ borderRadius: '.5rem', border: '1px solid #f3f4f6', boxShadow: '0 4px 12px rgba(0,0,0,0.04)', padding: '10px 14px', fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#fbb905ff"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#colorSales)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#fbb905ff', strokeWidth: 2, stroke: '#fff' }}
                />
                <Area
                  type="monotone"
                  dataKey="profit"
                  stroke="#0D4A3E"
                  strokeWidth={1.5}
                  fillOpacity={1}
                  fill="url(#colorProfit)"
                  dot={false}
                  activeDot={{ r: 4, fill: '#0D4A3E', strokeWidth: 2, stroke: '#fff' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent sales */}
        <div className="bg-[#FFFDF8] rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="bg-[#FCEFD9] px-6 py-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">Recent sales</h3>
            <Link to="/dashboard/sales" className="text-xs font-medium text-emerald-800 hover:text-emerald-950 transition-colors flex items-center gap-1">
              All <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-amber-100/60 flex-1 px-6 py-2">
            {recentSales?.length > 0 ? recentSales.map((sale: any, i: number) => (
              <div key={i} className="flex items-center justify-between py-3 hover:bg-[#FCEFD9]/40 transition-colors -mx-2 px-2 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-[#C8F3DC] flex items-center justify-center text-emerald-900 flex-shrink-0">
                    <DollarSign size={15} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{sale.customerName || 'Walk-in'}</p>
                    <p className="text-xs text-gray-400 hl-mono">#{sale.id.slice(-8).toUpperCase()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 hl-mono">KES {Number(sale.totalAmount).toLocaleString()}</p>
                  <p className="text-xs text-gray-400 hl-mono">{new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-gray-400 text-center py-10">No recent sales</p>
            )}
          </div>

        </div>
      </div>

      {/* Sales channels */}
      {stats?.profitBySource && stats.profitBySource.length > 0 && (
        <div className="bg-[#FFFDF8] rounded-xl shadow-sm overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between bg-[#FCEFD9] px-6 py-4 gap-2">
            <div>
              <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <PieChart size={15} className="text-amber-700" />
                Sales channels
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Filter by channel — click to drill in</p>
            </div>
          </div>

          <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {stats.profitBySource.map((source: any, i: number) => {
              const margin = source.sales > 0 ? Math.round((source.profit / source.sales) * 100) : 0;
              const channelTones = ['bg-[#C8F3DC]/60', 'bg-[#CBE6FF]/60', 'bg-[#DFD7FF]/60', 'bg-[#FCE8B2]/60'];
              return (
                <Link
                  to={`/dashboard/sales?source=${encodeURIComponent(source.name)}`}
                  key={i}
                  className={`${channelTones[i % channelTones.length]} rounded-xl p-5 hover:brightness-[0.98] transition-all group`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-gray-400">{source.name}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${margin > 20 ? 'bg-emerald-50 text-[#0D4A3E]' : 'bg-gray-50 text-gray-500'}`}>
                      {margin}%
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 mb-1">Gross revenue</p>
                  <p className="text-xl font-semibold text-gray-900 hl-mono tracking-tight">KES {Number(source.sales || 0).toLocaleString()}</p>

                  <div className="mt-4 pt-3 border-t border-gray-50 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400">Profit</p>
                      <p className="text-sm font-medium text-[#0D4A3E] hl-mono">KES {Number(source.profit || 0).toLocaleString()}</p>
                    </div>
                    <ArrowUpRight size={14} className="text-gray-300 group-hover:text-[#0D4A3E] transition-colors" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

    </div>
  )
}

// ─── KPI Strip with progressive reveal ───────────────────────────────────────

function KpiStrip({ stats, threshold, net, netIsPositive }: any) {
  const [expanded, setExpanded] = useState(false)
  return (
    <div className="space-y-3">
      {/* Always-visible: the two numbers that matter most day-to-day */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <SummaryCell
          icon={Zap}
          label="Daily sales"
          value={`KES ${stats?.dailySales?.toLocaleString() || '0'}`}
          sub={`Profit: KES ${stats?.profit?.toLocaleString() || '0'}`}
          bgClass="bg-[#C8F3DC]"
          tone="good"
        />
        <SummaryCell
          icon={Wallet}
          label="Net profit (MTD)"
          value={`${netIsPositive ? '' : '−'}KES ${Math.abs(net).toLocaleString()}`}
          sub={`After KES ${(stats?.mtdExpenses || 0).toLocaleString()} expenses`}
          bgClass={netIsPositive ? 'bg-[#CBE6FF]' : 'bg-[#FFC9D4]'}
          tone={netIsPositive ? 'sky' : 'warn'}
        />
      </div>

      {/* Expandable: additional 3 metrics */}
      {expanded && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-in fade-in duration-200">
          <SummaryCell
            icon={Users}
            label="New customers"
            value={String(stats?.newCustomers || '0')}
            sub="Total registered"
            bgClass="bg-[#DFD7FF]"
            tone="violet"
          />
          <FeatureGate feature="low_stock_alerts" variant="tease">
            <SummaryCell
              icon={Package}
              label="Out of stock"
              value={String(stats?.outOfStockCount || '0')}
              sub={`Items below ${threshold} qty`}
              bgClass="bg-[#FCE8B2]"
              tone="amber"
            />
          </FeatureGate>
          <SummaryCell
            icon={TrendingUp}
            label="MTD gross profit"
            value={`KES ${stats?.mtdProfit?.toLocaleString() || '0'}`}
            sub="This month (cost margin)"
            bgClass="bg-[#FFDCCB]"
            tone="peach"
          />
        </div>
      )}

      {/* Expand toggle */}
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-center gap-1.5 py-2 text-[11px] font-semibold text-gray-600 hover:text-gray-900 bg-[#FFFDF8] border border-amber-100 rounded-xl shadow-sm transition-colors"
      >
        {expanded ? (
          <>Hide metrics <ChevronUp size={13} /></>
        ) : (
          <>See all metrics <ChevronDown size={13} /></>
        )}
      </button>
    </div>
  )
}

// ─── Overview cell ──────────────────────────────────────────────────────────

function SummaryCell({ icon: Icon, label, value, sub, tone = 'default', bgClass = 'bg-white' }: {
  icon: any
  label: string
  value: string
  sub: string
  tone?: 'default' | 'good' | 'warn' | 'sky' | 'violet' | 'amber' | 'peach'
  bgClass?: string
}) {
  const toneColor =
    tone === 'warn' ? 'text-rose-950' :
    tone === 'good' ? 'text-emerald-950' :
    tone === 'sky' ? 'text-sky-950' :
    tone === 'violet' ? 'text-violet-950' :
    tone === 'amber' ? 'text-amber-950' :
    tone === 'peach' ? 'text-orange-950' : 'text-gray-900'

  return (
    <div className={`${bgClass} rounded-xl p-5 shadow-sm`}>
      <div className={`flex items-center gap-2 mb-2 ${toneColor} opacity-75`}>
        <Icon size={15} />
        <p className="text-xs font-medium">{label}</p>
      </div>
      <p className={`text-2xl font-semibold hl-mono tracking-tight ${toneColor}`}>{value}</p>
      <p className={`text-xs mt-1 ${toneColor} opacity-70`}>{sub}</p>
    </div>
  )
}