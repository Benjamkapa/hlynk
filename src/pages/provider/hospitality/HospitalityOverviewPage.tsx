import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  CalendarCheck, Building, TrendingUp, Wallet, Clock, Sparkles,
  Plus, RefreshCw, Users, ArrowRight, WifiOff
} from "lucide-react";
import InlineLoader from "../../../components/shared/InlineLoader";
import { resourcesApi, eventsApi, operationsApi, Resource, UniversalEvent, OperationTask } from "../../../lib/api/universal";
import { toast } from "sonner";

const STATUS_DOT: Record<string, string> = {
  AVAILABLE:   "bg-emerald-500",
  OCCUPIED:    "bg-blue-500",
  CLEANING:    "bg-purple-400",
  MAINTENANCE: "bg-amber-400",
  RESERVED:    "bg-slate-400",
};

const STATUS_LABEL: Record<string, string> = {
  AVAILABLE:   "Available",
  OCCUPIED:    "Occupied",
  CLEANING:    "Cleaning",
  MAINTENANCE: "Maintenance",
  RESERVED:    "Reserved",
};

export default function HospitalityOverviewPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [events, setEvents] = useState<UniversalEvent[]>([]);
  const [operations, setOperations] = useState<OperationTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const fetchData = async () => {
    setLoading(true);
    const offlineNow = typeof navigator !== "undefined" && !navigator.onLine;
    setIsOffline(offlineNow);

    if (offlineNow) {
      const cRes = localStorage.getItem("hlynk_cached_resources");
      const cEvt = localStorage.getItem("hlynk_cached_events");
      const cOps = localStorage.getItem("hlynk_cached_operations");
      if (cRes) setResources(JSON.parse(cRes));
      if (cEvt) setEvents(JSON.parse(cEvt));
      if (cOps) setOperations(JSON.parse(cOps));
      setLoading(false);
      return;
    }

    try {
      const [resData, evtData, opData] = await Promise.all([
        resourcesApi.getResources({}),
        eventsApi.getEvents({ eventType: "BOOKING" }),
        operationsApi.getOperations(),
      ]);
      setResources(resData);
      setEvents(evtData);
      setOperations(opData);
      localStorage.setItem("hlynk_cached_resources", JSON.stringify(resData));
      localStorage.setItem("hlynk_cached_events", JSON.stringify(evtData));
      localStorage.setItem("hlynk_cached_operations", JSON.stringify(opData));
    } catch (err: any) {
      const cRes = localStorage.getItem("hlynk_cached_resources");
      const cEvt = localStorage.getItem("hlynk_cached_events");
      const cOps = localStorage.getItem("hlynk_cached_operations");
      if (cRes) setResources(JSON.parse(cRes));
      if (cEvt) setEvents(JSON.parse(cEvt));
      if (cOps) setOperations(JSON.parse(cOps));
      if (navigator.onLine) {
        toast.error("Failed to load data", { description: err.message });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const units = resources.filter(r => r.type !== "PROPERTY");
  const totalUnits = units.length;
  const occupiedUnits = units.filter(r => r.status === "OCCUPIED").length;
  const availableUnits = units.filter(r => r.status === "AVAILABLE").length;
  const utilizationRate = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;

  const totalRevenue = events.reduce((sum, e) => sum + (Number(e.paidAmount) || 0), 0);
  const pendingBalances = events.reduce((sum, e) => sum + (Number(e.balance) || 0), 0);
  const activeBookings = events.filter(e => e.status === "CONFIRMED" || e.status === "CHECKED_IN");
  const pendingTasks   = operations.filter(o => o.status === "PENDING" || o.status === "IN_PROGRESS");

  return (
    <div className="space-y-8 pt-4">
      {/* Offline Banner */}
      {isOffline && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs font-medium text-amber-800">
          <WifiOff size={15} className="text-amber-600 shrink-0" />
          <span>Offline Mode: Operating with cached hospitality data.</span>
        </div>
      )}
      {/* Header */}
      <div className="flex items-center justify-between py-5">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Overview</h1>
          <p className="text-sm text-slate-500 mt-0.5">Real-time hospitality dashboard</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2.5 bg-white border border-slate-200 rounded-full hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={15} className={`text-slate-600 ${loading ? "animate-spin" : ""}`} />
          </button>
          <Link
            to="/dashboard/hospitality/bookings"
            className="flex items-center gap-1.5 bg-[#0D4A3E] text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-[#0A3D33] transition-colors"
          >
            <Plus size={15} /> New booking
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: "Utilization", value: `${utilizationRate}%`, sub: `${occupiedUnits}/${totalUnits} units active`, bg: "bg-[#DFD7FF]", text: "text-violet-950" },
          { label: "Revenue collected", value: `KES ${totalRevenue.toLocaleString()}`, sub: "Total paid in", bg: "bg-[#C8F3DC]", text: "text-emerald-950" },
          { label: "Pending balances", value: `KES ${pendingBalances.toLocaleString()}`, sub: "Uncollected", bg: pendingBalances > 0 ? "bg-[#FCE8B2]" : "bg-[#CBE6FF]", text: pendingBalances > 0 ? "text-amber-950" : "text-sky-950" },
          { label: "Open tasks", value: `${pendingTasks.length}`, sub: `${availableUnits} units available`, bg: pendingTasks.length > 0 ? "bg-[#FFDCCB]" : "bg-[#C8F3DC]", text: pendingTasks.length > 0 ? "text-orange-950" : "text-emerald-950" },
        ].map((kpi) => (
          <div key={kpi.label} className={`${kpi.bg} rounded-xl p-4 shadow-sm`}>
            <p className={`text-xs font-medium ${kpi.text} opacity-75`}>{kpi.label}</p>
            <p className={`text-xl font-bold mt-1 ${kpi.text}`}>{kpi.value}</p>
            <p className={`text-[11px] mt-0.5 ${kpi.text} opacity-70`}>{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {[
          { to: "/dashboard/hospitality/properties", label: "Units & Vehicles", sub: `${totalUnits} total`, icon: Building, card: "bg-emerald-50/80 border-emerald-200/70", iconBg: "bg-[#C8F3DC] text-emerald-900" },
          { to: "/dashboard/hospitality/bookings",   label: "Bookings",         sub: `${activeBookings.length} active`, icon: CalendarCheck, card: "bg-sky-50/80 border-sky-200/70", iconBg: "bg-[#CBE6FF] text-sky-900" },
          { to: "/dashboard/hospitality/operations", label: "Tasks",            sub: `${pendingTasks.length} pending`, icon: Sparkles, card: "bg-violet-50/80 border-violet-200/70", iconBg: "bg-[#DFD7FF] text-violet-900" },
        ].map(({ to, label, sub, icon: Icon, card, iconBg }) => (
          <Link
            key={to}
            to={to}
            className={`group flex items-center justify-between ${card} border rounded-xl p-4 hover:brightness-[0.98] hover:shadow-sm transition-all`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shadow-sm`}>
                <Icon size={17} />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{label}</p>
                <p className="text-xs text-slate-600">{sub}</p>
              </div>
            </div>
            <ArrowRight size={15} className="text-slate-400 group-hover:text-slate-700 transition-colors" />
          </Link>
        ))}
      </div>

      {/* Units status grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Unit Status */}
        <div className="bg-[#FFFDF8] border border-amber-100/80 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between bg-[#FCEFD9] px-5 py-3.5 border-b border-amber-100/80">
            <p className="text-sm font-semibold text-slate-900">Unit status</p>
            <span className="text-xs font-medium text-amber-900 bg-[#FCE8B2] px-2.5 py-0.5 rounded-full">{totalUnits} total</span>
          </div>
          <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <InlineLoader size="sm" color="text-slate-300" />
            </div>
          ) : units.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-xs text-slate-400">No units added yet</p>
              <Link to="/dashboard/hospitality/properties" className="text-xs w-fit mx-auto font-medium text-slate-700 mt-1 block bg-[#0D4A3E] text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-[#0A3D33] transition-colors">
                Add your first unit
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {units.map((room) => (
                <div key={room.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${STATUS_DOT[room.status] || "bg-slate-300"}`} />
                    <span className="text-sm text-slate-800 truncate">{room.title}</span>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0 ml-2">
                    {STATUS_LABEL[room.status] || room.status}
                  </span>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>

        {/* Active Bookings */}
        <div className="bg-[#FFFDF8] border border-amber-100/80 rounded-xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between bg-[#FCEFD9] px-5 py-3.5 border-b border-amber-100/80">
            <p className="text-sm font-semibold text-slate-900">Active bookings</p>
            <Link to="/dashboard/hospitality/bookings" className="text-xs text-emerald-800 hover:text-emerald-950 font-semibold">
              View all
            </Link>
          </div>
          <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <InlineLoader size="sm" color="text-slate-300" />
            </div>
          ) : activeBookings.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-xs text-slate-400">No active bookings</p>
              <Link to="/dashboard/hospitality/bookings" className="text-xs w-fit mx-auto font-medium text-slate-700 mt-1 block bg-[#0D4A3E] text-white text-sm font-medium px-4 py-2.5 rounded-full hover:bg-[#0A3D33] transition-colors">
                Create a booking
              </Link>
            </div>
          ) : (
            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {activeBookings.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {b.customerName || b.guestName || "Guest"}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{b.resourceTitle}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-slate-900">KES {Number(b.totalAmount).toLocaleString()}</p>
                    {Number(b.balance) > 0 ? (
                      <p className="text-xs text-amber-600">Bal: {Number(b.balance).toLocaleString()}</p>
                    ) : (
                      <p className="text-xs text-emerald-600">Paid</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}
