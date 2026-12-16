import { useState, useEffect, useRef, useMemo } from "react";
import { useAuth } from "../../lib/auth/AuthContext";
import {
  Home,
  Calendar,
  BarChart2,
  Users,
  Settings,
  LogOut,
  Package,
  ShoppingCart,
  Zap,
  Clock,
  LibraryBig,
  AlertTriangle,
  User,
  CircleEllipsis,
  Lock,
  Bolt,
  Shield,
  X,
  Terminal,
  ShieldCheck,
  Receipt,
  CreditCard,
  Hotel,
  Building,
  CalendarCheck,
  Sparkles,
  Plus,
  DollarSign,
  Tag,
  Wrench,
  TrendingUp,
  Wallet,
  Grid,
  MoreHorizontal,
  Bell,
} from "lucide-react";
import {
  useLocation,
  Outlet,
  NavLink,
  Link,
  useNavigate,
} from "react-router-dom";
import SettingsOtpModal, {
  grantOneTimeSettingsPass,
  isSettingsOtpUnlocked,
} from "./SettingsOtpModal";
import TopNav from "./TopNav";
import { toast } from "sonner";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useDragControls,
  useTransform,
} from "framer-motion";
import { MobileGestures } from "./MobileGestures";
import { hasOfflinePin } from "../../lib/offline/offlinePin";
import { Modal } from "./Modal";
import { canUseCustomSidebarLogo } from "./FeatureGate";
import { PwaInstallButton } from "./PwaInstallPrompt";
import { DraggableBottomSheet } from "./DraggableBottomSheet";

const EtimsIcon = ({
  className,
  size = 20,
}: {
  className?: string;
  size?: number;
}) => (
  <img
    src="https://etims.kra.go.ke/assets/images/logo.jpg"
    alt="eTIMS"
    style={{ width: size, height: size }}
    className={`${className || ""} object-contain mix-blend-darken shrink-0`}
  />
);

const MpesaIcon = ({
  className,
  size = 20,
}: {
  className?: string;
  size?: number;
}) => (
  <img
    src="https://monisnapcontent.kinsta.cloud/wp-content/uploads/2021/09/M-PESA_LOGO-640x467.png?v=1632335437"
    alt="M-Pesa"
    style={{ width: size, height: size }}
    className={`${className || ""} object-contain shrink-0`}
  />
);

const KcbIcon = ({
  className,
  size = 20,
}: {
  className?: string;
  size?: number;
}) => (
  <img
    src="https://buni.kcbgroup.com/_nuxt/logo.71b8fc4b.svg"
    alt="KCB"
    style={{ width: size, height: size }}
    className={`${className || ""} object-contain shrink-0`}
  />
);

interface NavItem {
  to: string;
  label: string;
  icon: any;
  permission?: string;
  role?: "PROVIDER" | "SUPER_ADMIN" | "STAFF" | "CUSTOMER";
  plan?: "PLUS" | "MAX";
  module?: "POS" | "HOSPITALITY";
  end?: boolean;
  isComingSoon?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 1024);
  useEffect(() => {
    const fn = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return isDesktop;
}

export default function ProviderLayout() {
  const { user, logout, lock } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();

  const [isCollapsed, setIsCollapsed] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDesktopOtpModal, setShowDesktopOtpModal] = useState(false);
  const [desktopOtpTarget, setDesktopOtpTarget] = useState<string>("/dashboard/settings");

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isDesktop || !mobileOpen) return;
    let t: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(t);
      t = setTimeout(() => setMobileOpen(false), 300_000);
    };
    reset();
    window.addEventListener("mousemove", reset);
    window.addEventListener("keydown", reset);
    window.addEventListener("click", reset);
    return () => {
      clearTimeout(t);
      window.removeEventListener("mousemove", reset);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("click", reset);
    };
  }, [mobileOpen, isDesktop]);

  const userModules = useMemo(() => {
    let mods: string[] = [];
    if (Array.isArray(user?.activeModules)) mods = user.activeModules;
    else if (typeof user?.activeModules === "string") {
      try {
        mods = JSON.parse(user.activeModules);
      } catch (_) {}
    }
    if (!mods.length) mods = ["POS"];
    return mods;
  }, [user]);

  const navGroups: NavGroup[] = [
    {
      label: "Main",
      items: [
        {
          to: "/dashboard",
          label: "Home",
          icon: Home,
          end: true,
          permission: "overview",
        },
      ],
    },
    {
      label: "Sales",
      items: [
        {
          to: "/dashboard/sales/new",
          label: "Make a Sale",
          icon: Plus,
          permission: "sales",
          module: "POS",
        },
        {
          to: "/dashboard/sales",
          label: "History",
          icon: Receipt,
          end: true,
          permission: "sales",
          module: "POS",
        },
        {
          to: "/dashboard/expenses",
          label: "Expenses",
          icon: DollarSign,
          permission: "sales",
          module: "POS",
        },
      ],
    },
    {
      label: "Products",
      items: [
        {
          to: "/dashboard/products",
          label: "Products",
          icon: Tag,
          permission: "products",
          module: "POS",
        },
        {
          to: "/dashboard/customers",
          label: "Customers",
          icon: Users,
          permission: "customers",
        },
      ],
    },
    {
      label: "Rentals",
      items: [
        {
          to: "/dashboard/hospitality",
          label: "Overview",
          icon: Hotel,
          end: true,
          permission: "hospitality",
          module: "HOSPITALITY",
        },
        {
          to: "/dashboard/hospitality/bookings",
          label: "Bookings",
          icon: CalendarCheck,
          permission: "hospitality",
          module: "HOSPITALITY",
        },
        {
          to: "/dashboard/hospitality/properties",
          label: "Rooms",
          icon: Building,
          permission: "properties",
          module: "HOSPITALITY",
        },
        {
          to: "/dashboard/hospitality/operations",
          label: "Tasks",
          icon: Wrench,
          permission: "operations",
          module: "HOSPITALITY",
        },
      ],
    },
    {
      label: "Analytics",
      items: [
        {
          to: "/dashboard/reports",
          label: "Reports",
          icon: TrendingUp,
          permission: "reports",
          plan: "PLUS",
        },
      ],
    },
    {
      label: "Team",
      items: [
        {
          to: "/dashboard/staff",
          label: "Staff",
          icon: Users,
          permission: "staff",
          plan: "PLUS",
        },
      ],
    },
    {
      label: "Account",
      items: [
        {
          to: "/dashboard/notifications",
          label: "Notifications",
          icon: Bell,
          permission: "overview",
        },
        // {
        //   to: "/dashboard/logs",
        //   label: "Audit Log",
        //   icon: ShieldCheck,
        //   permission: "logs",
        //   plan: "MAX",
        // },
        {
          to: "/dashboard/subscription",
          label: "Subscription",
          icon: CreditCard,
          role: "PROVIDER",
        },
        {
          to: "/dashboard/developer",
          label: "Developer",
          icon: Terminal,
          role: "PROVIDER",
          plan: "PLUS",
        },
      ],
    },
  ];

  const getPlanWeight = (p: string) =>
    p.includes("MAX") ? 3 : p.includes("PLUS") ? 2 : 1;

  const filteredGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items
        .map((item) => {
          if (item.module && !userModules.includes(item.module)) return null;

          if (user?.role === "SUPER_ADMIN") return { ...item, isLocked: false };
          if (user?.role === "STAFF") {
            if (item.permission && !user.permissions?.includes(item.permission))
              return null;
            if (
              item.to.includes("subscription") ||
              item.to.includes("developer") ||
              (item as any).role === "PROVIDER"
            )
              return null;
          }

          let isLocked = false;
          const currentPlan = (
            user?.subscription?.planName || "LITE"
          ).toUpperCase();
          const subStatus = Number(user?.subscription?.status);
          const isTrialAccount =
            subStatus === 2 ||
            user?.subscription?.status === "TRIAL" ||
            currentPlan === "TRIAL";
          const userWeight = getPlanWeight(currentPlan);
          const requiredWeight = item.plan ? getPlanWeight(item.plan) : 1;
          if (!isTrialAccount && userWeight < requiredWeight && user?.role !== "STAFF")
            isLocked = true;
          if (
            user?.role !== "STAFF" &&
            (item as any).role &&
            user?.role !== (item as any).role
          )
            isLocked = true;

          return { ...item, isLocked };
        })
        .filter((item): item is any => item !== null),
    }))
    .filter((group) => group.items.length > 0);

  const isTrial =
    Number(user?.subscription?.status) === 2 ||
    user?.subscription?.status === "TRIAL" ||
    String(user?.subscription?.planName || "").toUpperCase() === "TRIAL";
  const targetEndDate = isTrial
    ? user?.subscription?.trialEndDate || user?.subscription?.endDate
    : user?.subscription?.endDate;
  const timeRemainingMs = targetEndDate
    ? new Date(targetEndDate).getTime() - Date.now()
    : 0;
  const daysRemaining = Math.max(0, Math.ceil(timeRemainingMs / 86_400_000));
  const isCritical = daysRemaining < 3 && timeRemainingMs > 0;
  const isExpiringSoon = daysRemaining <= 5 && timeRemainingMs > 0;
  const isExpired = Number(user?.subscription?.status) === 1;
  const isTrialExpired = isTrial && isExpired;

  const sidebarExpanded = isDesktop ? !isCollapsed || isHovered : mobileOpen;
  const RAIL_W = isDesktop ? 68 : 60;
  const FULL_W = 220;

  const sidebarContent = useMemo(() => {
    const isCustomLogoAllowed = canUseCustomSidebarLogo(user);
    const activeLogo =
      isCustomLogoAllowed && user?.logoUrl ? user.logoUrl : null;
    const sidebarLogo = activeLogo || "/fav.png";

    return (
      <div className="flex flex-col h-full bg-transparent">
        <div
          className={`h-16 lg:h-20 flex items-center flex-shrink-0 border-b border-slate-200/50 bg-transparent pt-[max(1.5rem,calc(env(safe-area-inset-top,0px)+0.75rem))] lg:pt-0 ${sidebarExpanded ? "px-5" : "justify-center"}`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {sidebarExpanded ? (
              <motion.div
                key="full"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18 }}
                className="flex items-center gap-3 overflow-hidden"
              >
                <img
                  src={sidebarLogo}
                  alt={user?.businessName || "hlynk"}
                  className={`h-8 w-8 lg:h-9 lg:w-9 object-contain ${activeLogo ? "rounded-lg p-0.5" : ""}`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/fav.png";
                  }}
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm text-emerald-900 font-bold text-[#00694B] truncate tracking-tight leading-none">
                    {user?.businessName}
                  </span>
                </div>
              </motion.div>
            ) : (
              <motion.img
                key="icon"
                src={sidebarLogo}
                alt={user?.businessName || "hlynk"}
                className={`h-6 w-6 lg:h-7 lg:w-7 object-contain ${activeLogo ? "rounded-md p-0.5" : ""}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/fav.png";
                }}
              />
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-3 space-y-4 overflow-y-auto overflow-x-hidden pt-2 custom-scrollbar">
          {filteredGroups.map((group) => (
            <div key={group.label}>
              <AnimatePresence>
                {sidebarExpanded && (
                  <motion.p
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 px-3 mb-2 whitespace-nowrap"
                  >
                    {group.label}
                  </motion.p>
                )}
              </AnimatePresence>

              <div className="space-y-0.5">
                {group.items.map((item, itemIdx) => {
                  const navPalettes = [
                    { active: "bg-emerald-100/90 text-emerald-800 shadow-sm", hover: "hover:bg-emerald-50/70 hover:text-emerald-700", icon: "text-emerald-600" },
                    { active: "bg-sky-100/90 text-sky-800 shadow-sm", hover: "hover:bg-sky-50/70 hover:text-sky-700", icon: "text-sky-600" },
                    { active: "bg-violet-100/90 text-violet-800 shadow-sm", hover: "hover:bg-violet-50/70 hover:text-violet-700", icon: "text-violet-600" },
                    { active: "bg-rose-100/90 text-rose-800 shadow-sm", hover: "hover:bg-rose-50/70 hover:text-rose-700", icon: "text-rose-600" },
                    { active: "bg-amber-100/90 text-amber-800 shadow-sm", hover: "hover:bg-amber-50/70 hover:text-amber-700", icon: "text-amber-600" },
                    { active: "bg-indigo-100/90 text-indigo-800 shadow-sm", hover: "hover:bg-indigo-50/70 hover:text-indigo-700", icon: "text-indigo-600" },
                    { active: "bg-teal-100/90 text-teal-800 shadow-sm", hover: "hover:bg-teal-50/70 hover:text-teal-700", icon: "text-teal-600" },
                    { active: "bg-fuchsia-100/90 text-fuchsia-800 shadow-sm", hover: "hover:bg-fuchsia-50/70 hover:text-fuchsia-700", icon: "text-fuchsia-600" },
                  ];
                  const navColor = navPalettes[(item.label.length + itemIdx) % navPalettes.length];

                  const iconEl = (
                    <div className="relative flex-shrink-0">
                      <item.icon
                        className={`${sidebarExpanded ? "w-[18px] h-[18px]" : "w-[18px] h-[18px] lg:w-[20px] lg:h-[20px]"} ${navColor.icon}`}
                      />
                      {item.isLocked && (
                        <div className="absolute -top-1 -right-1 h-3 w-3 bg-amber-500 rounded-full flex items-center justify-center border-2 border-white">
                          <Lock size={6} className="text-white fill-white" />
                        </div>
                      )}
                    </div>
                  );

                  const labelEl = sidebarExpanded && (
                    <motion.div
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between flex-1 min-w-0 ml-3"
                    >
                      <span className="text-sm font-bold whitespace-nowrap truncate">
                        {item.label}
                      </span>
                      {item.isComingSoon ? (
                        <span className="text-[7px] font-black bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full uppercase tracking-widest ml-2 flex-shrink-0">
                          Soon
                        </span>
                      ) : (
                        item.isLocked && (
                          <span className="text-[7px] font-black bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full uppercase tracking-widest ml-2 flex-shrink-0">
                            {item.plan === "MAX" ? "Business Pro" : "Starter"}
                          </span>
                        )
                      )}
                    </motion.div>
                  );

                  const tooltip = !sidebarExpanded && isDesktop && (
                    <div className="absolute left-[calc(100%+10px)] bg-slate-900 text-white px-3 py-1.5 rounded-[.4rem] text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 invisible group-hover:visible translate-x-2 group-hover:translate-x-0 transition-all pointer-events-none whitespace-nowrap z-[200] shadow-2xl">
                      {item.label} {item.isComingSoon ? "(Coming Soon)" : ""}
                      <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-slate-900" />
                    </div>
                  );

                  const baseClass = `group relative flex items-center rounded-[.45rem] transition-all duration-150 ${sidebarExpanded ? "px-3 py-2.5" : "justify-center py-2.5 px-0"}`;

                  if (item.isComingSoon) {
                    return (
                      <NavLink
                        key={item.label}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                          `${baseClass} opacity-50 grayscale hover:opacity-80 cursor-pointer ${isActive ? "bg-slate-100 text-slate-700" : "text-slate-400 hover:bg-slate-50"}`
                        }
                      >
                        {iconEl}
                        {labelEl}
                        {tooltip}
                      </NavLink>
                    );
                  }

                  if (item.isLocked) {
                    return (
                      <div
                        key={item.label}
                        className={`${baseClass} opacity-50 cursor-not-allowed`}
                      >
                        {iconEl}
                        {labelEl}
                        {tooltip}
                      </div>
                    );
                  }

                  return (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      end={item.end}
                      onClick={(e) => {
                        if (
                          item.to === "/dashboard/developer" &&
                          user?.role === "PROVIDER" &&
                          !isSettingsOtpUnlocked(user?.id)
                        ) {
                          e.preventDefault();
                          setDesktopOtpTarget("/dashboard/developer");
                          setShowDesktopOtpModal(true);
                        }
                      }}
                      className={({ isActive }) =>
                        `${baseClass} ${
                          isActive
                            ? `${navColor.active} font-bold`
                            : `text-slate-600 ${navColor.hover}`
                        }`
                      }
                    >
                      {iconEl}
                      {labelEl}
                      {tooltip}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div
          className={`flex-shrink-0 p-3 mt-auto border-t border-slate-200/50 bg-transparent ${sidebarExpanded ? "" : "flex justify-center"}`}
        >
          <AnimatePresence>
            {sidebarExpanded && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="mb-3"
              >
                <Link
                  to="/dashboard/subscription"
                  className="block bg-emerald-900 rounded-[.5rem] p-3 hover:bg-emerald-800 transition-colors shadow-lg relative group"
                >
                  <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors rounded-[.5rem]" />
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-[8px] text-emerald-400 font-black uppercase tracking-widest">
                      {isTrial
                        ? "Free Trial"
                        : user?.subscription?.planName === "MAX"
                          ? "Business Pro"
                          : "Starter"}{" "}
                      Tier
                    </p>
                    {isCritical && (
                      <AlertTriangle
                        size={10}
                        className="text-amber-400 animate-pulse"
                      />
                    )}
                  </div>
                  <CountdownTimer expiryDate={targetEndDate} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="group relative w-full flex justify-center mt-2">
            <AnimatePresence>
              {showProfileModal && (
                <>
                  <div
                    className="fixed inset-0 z-[180]"
                    onClick={() => setShowProfileModal(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="absolute bottom-full mb-3 left-0 w-72 bg-white rounded p-4 shadow-2xl border border-slate-200 z-[190] text-left"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-3">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Account & Profile Options
                      </span>
                      <button
                        onClick={() => setShowProfileModal(false)}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-full hover:bg-slate-100 transition-colors"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <img
                          src={
                            user?.photoUrl ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "")}&background=0D4A3E&color=fff`
                          }
                          alt="Profile"
                          className="w-10 h-10 rounded-full object-cover border border-emerald-600/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">
                            {user?.name || user?.businessName}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate">
                            {user?.email}
                          </p>
                          <span className="inline-block mt-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                            {user?.role === "SUPER_ADMIN"
                              ? "Admin"
                              : user?.subscription?.planName || "Business"}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <button
                          onClick={() => {
                            setShowProfileModal(false);
                            if (
                              user?.role === "PROVIDER" &&
                              !isSettingsOtpUnlocked(user?.id)
                            ) {
                              setDesktopOtpTarget("/dashboard/settings");
                              setShowDesktopOtpModal(true);
                              return;
                            }
                            navigate(
                              user?.role === "SUPER_ADMIN"
                                ? "/admin/settings"
                                : "/dashboard/settings",
                            );
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 transition-colors border border-slate-100"
                        >
                          <User size={16} className="text-emerald-600" /> View
                          Profile & Business Info
                        </button>

                        <PwaInstallButton
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100 transition-colors border border-emerald-100"
                          label="Install hlynk App"
                        />

                        {!navigator.onLine && hasOfflinePin() && (
                          <button
                            onClick={() => {
                              setShowProfileModal(false);
                              lock();
                            }}
                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100"
                          >
                            <Lock size={16} className="text-slate-500" /> Lock
                            Screen (PIN)
                          </button>
                        )}

                        <button
                          onClick={async () => {
                            setShowProfileModal(false);
                            if (
                              window.confirm(
                                "Are you sure you want to log out?",
                              )
                            ) {
                              await logout();
                              if (navigator.onLine) {
                                navigate("/login");
                              } else {
                                toast.info(
                                  "Session locked. Enter your PIN to continue.",
                                );
                              }
                            }
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors border border-red-100"
                        >
                          <LogOut size={16} /> Log Out of System
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <button
              onClick={() => setShowProfileModal((v) => !v)}
              className={`flex items-center gap-3 transition-colors ${sidebarExpanded ? "w-full hover:bg-slate-100 p-2 rounded-md border border-slate-100/50" : "hover:scale-110 p-1 bg-slate-50 rounded-md border border-slate-100"}`}
              title="Profile & Options"
            >
              <div className="relative flex-shrink-0">
                <img
                  src={
                    user?.photoUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "")}&background=0D4A3E&color=fff`
                  }
                  alt="Profile"
                  className={`rounded-md object-cover border border-slate-200 ${sidebarExpanded ? "w-8 h-8" : "w-8 h-8"}`}
                />
                <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-[2px]">
                  <div className="bg-emerald-500 w-1.5 h-1.5 rounded-full" />
                </div>
              </div>

              {sidebarExpanded && (
                <div className="flex-1 min-w-0 text-left flex justify-between items-center pr-1">
                  <div className="min-w-0 truncate">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {user?.name || "Provider"}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500 truncate mt-0.5 group-hover:text-emerald-700 transition-colors">
                      Profile & Options
                    </p>
                  </div>
                  <LibraryBig
                    size={14}
                    className="text-slate-400 group-hover:text-emerald-700 flex-shrink-0 transition-colors"
                  />
                </div>
              )}
            </button>
            {!sidebarExpanded && isDesktop && (
              <div className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 bg-slate-900 text-white px-3 py-1.5 rounded-md text-xs font-semibold opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all pointer-events-none whitespace-nowrap z-[200] shadow-sm">
                Account & Profile
                <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-slate-900" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }, [
    sidebarExpanded,
    filteredGroups,
    user,
    isTrial,
    isCritical,
    targetEndDate,
    logout,
  ]);

  return (
    <MobileGestures>
      <div className="flex h-screen h-[100dvh] overflow-hidden bg-slate-50/50">
        <AnimatePresence>
          {!isDesktop && mobileOpen && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[65] bg-slate-900/40 lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
            />
          )}
        </AnimatePresence>

        {isDesktop && (
          <motion.aside
            animate={{ width: sidebarExpanded ? FULL_W : RAIL_W }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative flex-shrink-0 h-screen border-r border-slate-200/50 bg-transparent overflow-visible z-[70]"
            style={{ minWidth: RAIL_W }}
          >
            <motion.div
              animate={{ width: sidebarExpanded ? FULL_W : RAIL_W }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className={`absolute inset-y-0 left-0 bg-transparent overflow-hidden ${isCollapsed && isHovered ? "backdrop-blur-xl bg-white/75 shadow-2xl shadow-slate-200/70 border-r border-slate-200/60" : ""}`}
            >
              {sidebarContent}
            </motion.div>
          </motion.aside>
        )}

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {isCritical && user?.role === "PROVIDER" && (
            <div className="bg-red-600 text-white px-6 pb-3 pt-[calc(0.75rem+env(safe-area-inset-top,0px))] flex items-center justify-between z-[60] shadow-2xl flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={16} className="animate-bounce" />
                </div>
                <div>
                  <p className="text-[11px] font-black font-thin tracking-widest leading-none mb-0.5">
                    {isTrial
                      ? "Critical: Free Trial Expiry Imminent"
                      : "Critical: Subscription Expiry Imminent"}
                  </p>
                  <p className="text-[10px] font-medium opacity-80 tracking-widest leading-none">
                    {isTrial
                      ? `Your free trial expires in ${daysRemaining} ${daysRemaining === 1 ? "day" : "days"}. Purchase a plan now to keep your business running smoothly.`
                      : `Your access expires in ${daysRemaining} ${daysRemaining === 1 ? "day" : "days"}. Renew now to avoid business disruption.`}
                  </p>
                </div>
              </div>
              <Link
                to="/dashboard/subscription"
                className="ml-4 flex-shrink-0 px-5 py-2 glass-btn text-red-600 rounded-full text-[10px] font-black tracking-widest transition-all active:scale-95"
              >
                {isTrial ? "Upgrade Now" : "Top Up Now"}
              </Link>
            </div>
          )}

          <TopNav
            isCollapsed={isCollapsed}
            onToggleCollapse={() => {
              setIsCollapsed((v) => !v);
              setIsHovered(false);
            }}
            extraActions={
              <Link to="/dashboard/sales/new">
                {/* <Zap size={15} /> Record Sale */}
              </Link>
            }
          />

          <main className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-10 py-3 sm:py-4 lg:py-8 bg-slate-50/50 pb-28 lg:pb-8 max-w-full overflow-x-hidden">
            <Outlet />
          </main>
        </div>

        {!isDesktop && (
          <MobileBottomNav
            user={user}
            targetEndDate={targetEndDate}
            filteredGroups={filteredGroups}
            onOpenMobileMenu={() => setMobileOpen(true)}
          />
        )}

        <FloatingExpiryWidget
          user={user}
          targetEndDate={targetEndDate}
          isTrial={isTrial}
          daysRemaining={daysRemaining}
          isCritical={isCritical}
        />

        <SettingsOtpModal
          isOpen={showDesktopOtpModal}
          userId={user?.id}
          email={user?.email}
          sectionLabel={
            desktopOtpTarget === "/dashboard/developer"
              ? "Developer & Integrations"
              : "Account & Profile Options"
          }
          onClose={() => setShowDesktopOtpModal(false)}
          onVerified={() => {
            grantOneTimeSettingsPass(user?.id);
            setShowDesktopOtpModal(false);
            navigate(desktopOtpTarget);
          }}
        />

        <Modal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          title="Account & Profile Options"
          maxWidth="sm"
        >
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <img
                src={
                  user?.photoUrl ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "")}&background=0D4A3E&color=fff`
                }
                alt="Profile"
                className="w-10 h-10 rounded-full object-cover border border-emerald-600/20 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {user?.name || user?.businessName}
                </p>
                <p className="text-[10px] text-slate-500 truncate">
                  {user?.email}
                </p>
                <span className="inline-block mt-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {user?.role === "SUPER_ADMIN"
                    ? "Admin"
                    : user?.subscription?.planName || "Business"}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  if (
                    user?.role === "PROVIDER" &&
                    !isSettingsOtpUnlocked(user?.id)
                  ) {
                    setDesktopOtpTarget("/dashboard/settings");
                    setShowDesktopOtpModal(true);
                    return;
                  }
                  navigate(
                    user?.role === "SUPER_ADMIN"
                      ? "/admin/settings"
                      : "/dashboard/settings",
                  );
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-800 transition-colors border border-slate-100"
              >
                <User size={16} className="text-emerald-600" /> View Profile &
                Business Info
              </button>

              {!navigator.onLine && hasOfflinePin() && (
                <button
                  onClick={() => {
                    setShowProfileModal(false);
                    lock();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors border border-slate-100"
                >
                  <Lock size={16} className="text-slate-500" /> Lock Screen
                  (PIN)
                </button>
              )}

              <button
                onClick={async () => {
                  setShowProfileModal(false);
                  if (window.confirm("Are you sure you want to log out?")) {
                    await logout();
                    if (navigator.onLine) {
                      navigate("/login");
                    } else {
                      toast.info("Session locked. Enter your PIN to continue.");
                    }
                  }
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 transition-colors border border-red-100"
              >
                <LogOut size={16} /> Log Out of System
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </MobileGestures>
  );
}

function MobileBottomNav({
  user,
  targetEndDate,
  filteredGroups = [],
  onOpenMobileMenu,
}: {
  user: any;
  targetEndDate: string | undefined;
  filteredGroups?: NavGroup[];
  onOpenMobileMenu?: () => void;
}) {
  const [showMoreSheet, setShowMoreSheet] = useState(false);
  const [showProfileSheet, setShowProfileSheet] = useState(false);
  const [showMobileSettingsOtp, setShowMobileSettingsOtp] = useState(false);
  const [mobileOtpTarget, setMobileOtpTarget] = useState<string>("/dashboard/settings");
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, lock } = useAuth();

  useEffect(() => {
    setShowMoreSheet(false);
    setShowProfileSheet(false);
  }, [location.pathname]);

  const userModules = useMemo(() => {
    let mods: string[] = [];
    if (Array.isArray(user?.activeModules)) mods = user.activeModules;
    else if (typeof user?.activeModules === "string") {
      try {
        mods = JSON.parse(user.activeModules);
      } catch (_) {}
    }
    if (!mods.length) mods = ["POS"];
    return mods;
  }, [user]);

  const hasPos = userModules.includes("POS");
  const hasHosp = userModules.includes("HOSPITALITY");

  const homeItem = useMemo(() => {
    return {
      to: hasHosp && !hasPos ? "/dashboard/hospitality" : "/dashboard",
      label: "Home",
      icon: Home,
      end: true,
    };
  }, [hasPos, hasHosp]);

  const primaryLeftItem = useMemo(() => {
    if (hasHosp && !hasPos) {
      return {
        to: "/dashboard/hospitality/properties",
        label: "Units & Assets",
        icon: Building,
        end: false,
      };
    }
    return {
      to: "/dashboard/products",
      label: "Products",
      icon: Tag,
      end: false,
    };
  }, [hasPos, hasHosp]);

  const centerCtaItem = useMemo(() => {
    if (hasHosp && !hasPos) {
      return {
        to: "/dashboard/hospitality/bookings",
        label: "New Booking",
        icon: CalendarCheck,
        end: false,
      };
    }
    return {
      to: "/dashboard/sales/new",
      label: "Make Sale",
      icon: Plus,
      end: false,
    };
  }, [hasPos, hasHosp]);

  const overflowGroups = useMemo(() => {
    const mainPaths = [homeItem.to, primaryLeftItem.to, centerCtaItem.to];
    return filteredGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => !mainPaths.includes(item.to)),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredGroups, homeItem.to, primaryLeftItem.to, centerCtaItem.to]);

  const overflowItems = useMemo(
    () => overflowGroups.flatMap((g) => g.items),
    [overflowGroups],
  );

  const isOverflowActive = overflowItems.some(
    (item) =>
      location.pathname === item.to ||
      location.pathname.startsWith(item.to + "/"),
  );

  const renderNavItem = (item: any) => (
    <NavLink
      key={item.label}
      to={item.to}
      end={item.end}
      className="flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 no-tap-highlight"
    >
      {({ isActive }) => (
        <>
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${isActive ? "bg-emerald-50" : "bg-transparent"}`}
          >
            <item.icon
              className={`w-[18px] h-[18px] transition-colors ${isActive ? "text-[#0D4A3E]" : "text-[#0D4A3E] opacity-35"}`}
              strokeWidth={isActive ? 2.5 : 2}
            />
          </div>
          <span
            className={`text-[9px] font-normal transition-all truncate w-full text-center ${isActive ? "text-[#0D4A3E]" : "text-slate-400"}`}
          >
            {item.label}
          </span>
        </>
      )}
    </NavLink>
  );

  return (
    <div className="fixed inset-x-0 bottom-0 z-[95] lg:hidden flex flex-col items-center pointer-events-none">
      {/* Draggable "More" sheet */}
      <MoreSheet
        open={showMoreSheet}
        onClose={() => setShowMoreSheet(false)}
        items={overflowItems}
        onProtectedItem={(to) => {
          if (
            to === "/dashboard/developer" &&
            user?.role === "PROVIDER" &&
            !isSettingsOtpUnlocked(user?.id)
          ) {
            setMobileOtpTarget("/dashboard/developer");
            setShowMobileSettingsOtp(true);
            return true;
          }
          return false;
        }}
      />

      {/* Draggable "My Account" sheet */}
      <DraggableBottomSheet
        open={showProfileSheet}
        onClose={() => setShowProfileSheet(false)}
        title="My Account"
        zIndexBackdrop="z-[96]"
        zIndexSheet="z-[97]"
      >
        <div className="bg-[#FFFDF8]">
          {/* User identity card */}
          <div className="flex items-center gap-3 px-5 py-4 border-b border-amber-100/80 bg-[#FCEFD9]/60">
            <img
              src={
                user?.photoUrl ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "")}&background=0D4A3E&color=fff`
              }
              alt="Profile"
              className="w-12 h-12 rounded-full object-cover border border-emerald-600/20 flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-[9px] font-black text-amber-800/70 uppercase tracking-widest leading-none mb-1">
                Signed in as
              </p>
              <p className="text-sm font-bold text-slate-900 truncate">
                {user?.name || user?.businessName}
              </p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Icon grid */}
          <div className="grid grid-cols-4 gap-y-5 gap-x-1 px-3 pt-5 pb-[max(1.5rem,calc(env(safe-area-inset-bottom,0px)+1rem))]">
            {/* Profile & Settings */}
            <button
              type="button"
              onClick={() => {
                setShowProfileSheet(false);
                if (
                  user?.role === "PROVIDER" &&
                  !isSettingsOtpUnlocked(user?.id)
                ) {
                  setMobileOtpTarget("/dashboard/settings");
                  setShowMobileSettingsOtp(true);
                  return;
                }
                navigate(
                  user?.role === "SUPER_ADMIN"
                    ? "/admin/settings"
                    : "/dashboard/settings",
                );
              }}
              className="flex flex-col items-center gap-2 no-tap-highlight group active:scale-95 transition-transform"
            >
              <div className="w-[60px] h-[60px] rounded-full border-2 border-sky-200 flex items-center justify-center bg-[#CBE6FF] transition-colors group-active:brightness-95 shadow-sm">
                <Bolt className="w-6 h-6 text-sky-900" strokeWidth={1.75} />
              </div>
              <span className="text-[12px] leading-tight text-center px-0.5 text-slate-800 font-medium">
                Settings
              </span>
            </button>

            {/* Lock Screen — offline only */}
            {!navigator.onLine && hasOfflinePin() && (
              <button
                onClick={() => {
                  setShowProfileSheet(false);
                  lock();
                }}
                className="flex flex-col items-center gap-2 no-tap-highlight group active:scale-95 transition-transform"
              >
                <div className="w-[60px] h-[60px] rounded-full border-2 border-amber-200 flex items-center justify-center bg-[#FCE8B2] transition-colors group-active:brightness-95 shadow-sm">
                  <Lock className="w-6 h-6 text-amber-900" strokeWidth={1.75} />
                </div>
                <span className="text-[12px] leading-tight text-center px-0.5 text-slate-800 font-medium">
                  Lock Screen
                </span>
              </button>
            )}

            {/* Log Out */}
            <button
              onClick={async () => {
                setShowProfileSheet(false);
                await logout();
                if (navigator.onLine) {
                  navigate("/login");
                } else {
                  toast.info("Session locked. Enter your PIN to continue.");
                }
              }}
              className="flex flex-col items-center gap-2 no-tap-highlight group active:scale-95 transition-transform"
            >
              <div className="w-[60px] h-[60px] rounded-full border-2 border-rose-200 flex items-center justify-center bg-[#FFC9D4] transition-colors group-active:brightness-95 shadow-sm">
                <LogOut className="w-6 h-6 text-rose-800" strokeWidth={1.75} />
              </div>
              <span className="text-[12px] leading-tight text-center px-0.5 text-rose-700 font-medium">
                Log Out
              </span>
            </button>
          </div>
        </div>
      </DraggableBottomSheet>
      <div className="w-full pointer-events-auto glass-dock rounded-t-[3rem] pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom,0.6rem))]">
        <div className="flex items-end justify-evenly w-full px-4">
          {renderNavItem(homeItem)}
          {renderNavItem(primaryLeftItem)}
          <NavLink
            key={centerCtaItem.label}
            to={centerCtaItem.to}
            end={centerCtaItem.end}
            className="flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 no-tap-highlight"
          >
            {({ isActive }) => (
              <>
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 active:scale-95 -mt-2 shadow-md
                  ${isActive ? "bg-emerald-500 shadow-emerald-500/40 text-white" : "bg-[#0D4A3E] text-white shadow-emerald-900/30 hover:bg-emerald-800"}`}
                >
                  <centerCtaItem.icon className="w-6 h-6" strokeWidth={2.5} />
                </div>
                <span
                  className={`text-[9px] font-normal transition-all truncate w-full text-center mt-0.5 ${isActive ? "text-[#0D4A3E]" : "text-slate-400"}`}
                >
                  {centerCtaItem.label}
                </span>
              </>
            )}
          </NavLink>
          <button
            key="more-btn"
            onClick={() => {
              setShowProfileSheet(false);
              setShowMoreSheet((v) => !v);
            }}
            className="flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 no-tap-highlight"
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${showMoreSheet || isOverflowActive ? "bg-emerald-50" : "bg-transparent"}`}
            >
              <CircleEllipsis
                className={`w-[18px] h-[18px] transition-colors ${showMoreSheet || isOverflowActive ? "text-[#0D4A3E]" : "text-[#0D4A3E] opacity-35"}`}
              />
            </div>
            <span
              className={`text-[9px] font-normal transition-all truncate w-full text-center ${showMoreSheet || isOverflowActive ? "text-[#0D4A3E]" : "text-slate-400"}`}
            >
              More
            </span>
          </button>
          <button
            key="profile-btn"
            onClick={() => {
              setShowMoreSheet(false);
              setShowProfileSheet((v) => !v);
            }}
            className="flex-1 min-w-0 flex flex-col items-center gap-0.5 py-1 no-tap-highlight"
          >
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 overflow-hidden ${showProfileSheet || location.pathname.includes("/settings") ? "ring-2 ring-emerald-500 ring-offset-1" : ""}`}
            >
              <img
                src={
                  user?.photoUrl ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "")}&background=0D4A3E&color=fff`
                }
                alt="Profile"
                className="w-7 h-7 rounded-full object-cover"
              />
            </div>
            <span
              className={`text-[9px] font-bold transition-all truncate w-full text-center ${showProfileSheet || location.pathname.includes("/settings") ? "text-[#0D4A3E]" : "text-slate-400"}`}
            >
              You
            </span>
          </button>
        </div>
      </div>

      <SettingsOtpModal
        isOpen={showMobileSettingsOtp}
        userId={user?.id}
        email={user?.email}
        sectionLabel={
          mobileOtpTarget === "/dashboard/developer"
            ? "Developer & Integrations"
            : "Settings & Developer"
        }
        onClose={() => setShowMobileSettingsOtp(false)}
        onVerified={() => {
          grantOneTimeSettingsPass(user?.id);
          setShowMobileSettingsOtp(false);
          navigate(mobileOtpTarget);
        }}
      />
    </div>
  );
}

// ─── Draggable "More" bottom sheet ────────────────────────────────────────────
// Height hugs its content (no empty gap top or bottom), up to 90% of the screen.
// Drag it freely: it stays wherever you let go between "peek" and "fully open",
// and closes on a pull-down or a fast flick.
function MoreSheet({
  open,
  onClose,
  items,
  onProtectedItem,
}: {
  open: boolean;
  onClose: () => void;
  items: any[];
  onProtectedItem?: (to: string) => boolean;
}) {
  const dragControls = useDragControls();
  const [vh, setVh] = useState(() => window.innerHeight);
  const [contentH, setContentH] = useState(0);
  const [fullyOpen, setFullyOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const didDrag = useRef(false);

  // Sheet is exactly as tall as its content, capped at 90% of the viewport
  const maxH = Math.round(vh * 0.9);
  const sheetH = contentH ? Math.min(contentH, maxH) : Math.round(vh * 0.6);
  const overflowing = contentH > maxH;
  // Default (peek) position shows up to 55% of the screen
  const peekVisible = Math.min(sheetH, Math.round(vh * 0.55));
  const snaps = { expanded: 0, peek: sheetH - peekVisible, closed: sheetH };

  const snapsRef = useRef(snaps);
  snapsRef.current = snaps;

  const y = useMotionValue(window.innerHeight);

  const backdropOpacity = useTransform(y, (v) => {
    const s = snapsRef.current;
    const t = (v - s.peek) / (s.closed - s.peek || 1);
    return Math.max(0, Math.min(1, 1 - t));
  });

  useEffect(() => {
    const onResize = () => setVh(window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Measure the natural content height (header + grid)
  useEffect(() => {
    const measure = () => {
      const h =
        (headerRef.current?.offsetHeight || 0) +
        (gridRef.current?.offsetHeight || 0);
      if (h) setContentH(h);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (headerRef.current) ro.observe(headerRef.current);
    if (gridRef.current) ro.observe(gridRef.current);
    return () => ro.disconnect();
  }, [items.length]);

  // Track "fully open" so the grid only scrolls when the sheet is at the top
  useEffect(() => y.on("change", (v) => setFullyOpen(v <= 2)), [y]);

  const spring = {
    type: "spring" as const,
    stiffness: 380,
    damping: 36,
    mass: 0.9,
  };

  useEffect(() => {
    if (open) {
      setVisible(true);
      animate(y, snaps.peek, spring);
    } else {
      animate(y, snaps.closed, {
        ...spring,
        onComplete: () => setVisible(false),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, sheetH]);

  const handleDragEnd = (_: any, info: { velocity: { y: number } }) => {
    const s = snaps;
    const projected = y.get() + info.velocity.y * 0.2;
    // Pulled far enough down (or flicked down): close
    const closeThreshold = s.peek + (s.closed - s.peek) * 0.45;
    if (projected > closeThreshold) {
      onClose();
    } else {
      // Otherwise stay where it was released, within the allowed range
      const target = Math.max(s.expanded, Math.min(s.peek, projected));
      animate(y, target, spring);
    }
    setTimeout(() => (didDrag.current = false), 50);
  };

  const toggleHeight = () => {
    if (snaps.peek <= 0) return;
    animate(y, y.get() > snaps.peek / 2 ? snaps.expanded : snaps.peek, spring);
  };

  const gridScrolls = fullyOpen && overflowing;

  return (
    <>
      <motion.div
        className="fixed inset-0 z-[96] bg-slate-900/40"
        style={{
          opacity: backdropOpacity,
          pointerEvents: open ? "auto" : "none",
          visibility: visible ? "visible" : "hidden",
        }}
        onClick={onClose}
      />

      <motion.div
        className="fixed inset-x-0 bottom-0 z-[97] flex flex-col"
        style={{
          height: sheetH,
          y,
          pointerEvents: open ? "auto" : "none",
          visibility: visible ? "visible" : "hidden",
        }}
        drag="y"
        dragListener={false}
        dragControls={dragControls}
        dragConstraints={{ top: 0, bottom: snaps.closed }}
        dragElastic={0.05}
        dragMomentum={false}
        onDragStart={() => (didDrag.current = true)}
        onDragEnd={handleDragEnd}
      >
        <div className="bg-[#FFFDF8] rounded-t-[3rem] flex flex-col flex-1 min-h-0 overflow-hidden shadow-[0_-4px_24px_rgba(0,0,0,0.12)]">
          {/* Header (always a drag zone) */}
          <div
            ref={headerRef}
            className="flex-shrink-0 select-none"
            style={{ touchAction: "none" }}
            onPointerDown={(e) => dragControls.start(e)}
          >
            <motion.div
              className="flex justify-center pt-2.5 pb-1 cursor-grab active:cursor-grabbing"
              onTap={toggleHeight}
            >
              <div className="h-[4px] w-10 rounded-full bg-amber-300/80" />
            </motion.div>

            <div className="relative flex items-center justify-center px-5 py-2.5">
              <p className="text-lg font-semibold text-slate-900">
                Quick Actions
              </p>
              <button
                onPointerDown={(e) => e.stopPropagation()}
                onClick={onClose}
                className="absolute right-5 p-1 active:opacity-50 transition-opacity"
                aria-label="Close"
              >
                {/* <X size={20} strokeWidth={2} /> */}
              </button>
            </div>
          </div>

          {/* Grid: draggable unless it is fully open AND long enough to scroll */}
          <div
            className={`flex-1 min-h-0 ${gridScrolls ? "overflow-y-auto custom-scrollbar" : "overflow-hidden"}`}
            style={{ touchAction: gridScrolls ? "pan-y" : "none" }}
            onPointerDown={(e) => {
              if (!gridScrolls) dragControls.start(e);
            }}
          >
            <div
              ref={gridRef}
              className="grid grid-cols-3 gap-y-5 gap-x-1 px-3 pt-5 pb-[max(1.25rem,calc(env(safe-area-inset-bottom,0px)+0.75rem))]"
            >
              {items.map((item, i) => {
                const actionPalettes = [
                  { bg: "bg-[#C8F3DC]", border: "border-emerald-200", icon: "text-emerald-900" },
                  { bg: "bg-[#CBE6FF]", border: "border-sky-200", icon: "text-sky-900" },
                  { bg: "bg-[#FCE8B2]", border: "border-amber-200", icon: "text-amber-900" },
                  { bg: "bg-[#DFD7FF]", border: "border-violet-200", icon: "text-violet-900" },
                  { bg: "bg-[#FFDCCB]", border: "border-orange-200", icon: "text-orange-900" },
                  { bg: "bg-[#FFC9D4]", border: "border-rose-200", icon: "text-rose-900" },
                ];
                const pal = actionPalettes[i % actionPalettes.length];
                return (
                <motion.div
                  key={item.to}
                  initial={false}
                  animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  transition={{
                    delay: open ? 0.05 + i * 0.02 : 0,
                    duration: 0.2,
                  }}
                >
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={(e) => {
                      if (didDrag.current) {
                        e.preventDefault();
                        return;
                      }
                      if (onProtectedItem?.(item.to)) {
                        e.preventDefault();
                        onClose();
                        return;
                      }
                      onClose();
                    }}
                    className="flex flex-col items-center gap-2 no-tap-highlight group active:scale-95 transition-transform"
                  >
                    {({ isActive }) => (
                      <>
                        <div className="relative">
                          <div
                            className={`w-[60px] h-[60px] rounded-full border-2 flex items-center justify-center shadow-sm transition-all group-active:brightness-95 ${
                              isActive
                                ? "bg-[#0D4A3E] border-emerald-400"
                                : `${pal.bg} ${pal.border}`
                            }`}
                          >
                            <item.icon
                              className={`w-6 h-6 ${isActive ? "text-white" : pal.icon}`}
                              strokeWidth={1.75}
                            />
                          </div>
                          {item.isLocked && (
                            <div className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-amber-400 rounded-full border-2 border-white flex items-center justify-center">
                              <Lock
                                size={9}
                                className="text-white"
                                strokeWidth={2.5}
                              />
                            </div>
                          )}
                        </div>
                        <span
                          className={`text-[12px] leading-tight text-center px-0.5 ${
                            isActive
                              ? "text-emerald-800 font-semibold"
                              : "text-slate-700 font-medium"
                          }`}
                        >
                          {item.label}
                        </span>
                      </>
                    )}
                  </NavLink>
                </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

function MiniCountdown({ expiryDate }: { expiryDate: string }) {
  const calc = (d: string) => {
    const dist = new Date(d).getTime() - Date.now();
    if (dist < 0) return { d: 0, h: 0, m: 0, s: 0 };
    return {
      d: Math.floor(dist / 86_400_000),
      h: Math.floor((dist % 86_400_000) / 3_600_000),
      m: Math.floor((dist % 3_600_000) / 60_000),
      s: Math.floor((dist % 60_000) / 1000),
    };
  };
  const [t, setT] = useState(() => calc(expiryDate));
  useEffect(() => {
    let raf: number;
    let lastSec = -1;
    const tick = () => {
      const now = calc(expiryDate);
      if (now.s !== lastSec) {
        lastSec = now.s;
        setT(now);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [expiryDate]);
  return (
    <div className="flex gap-1.5">
      {[
        { v: t.d, l: "d" },
        { v: t.h, l: "h" },
        { v: t.m, l: "m" },
        { v: t.s, l: "s" },
      ].map((seg, i) => (
        <div key={i} className="flex items-baseline gap-0.5">
          <span className="text-[13px] font-black text-white leading-none hl-mono">
            {seg.v.toString().padStart(2, "0")}
          </span>
          <span className="text-[8px] font-black text-emerald-400 uppercase">
            {seg.l}
          </span>
          {i < 3 && (
            <span className="text-[10px] font-black text-emerald-600 ml-0.5">
              :
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function CountdownTimer({ expiryDate }: { expiryDate: string | undefined }) {
  const calc = (d: string) => {
    const dist = new Date(d).getTime() - Date.now();
    if (dist < 0) return { d: 0, h: 0, m: 0, s: 0 };
    return {
      d: Math.floor(dist / 86_400_000),
      h: Math.floor((dist % 86_400_000) / 3_600_000),
      m: Math.floor((dist % 3_600_000) / 60_000),
      s: Math.floor((dist % 60_000) / 1000),
    };
  };

  const [t, setT] = useState(() => (expiryDate ? calc(expiryDate) : null));

  useEffect(() => {
    if (!expiryDate) return;
    let raf: number;
    let lastSec = -1;
    const tick = () => {
      const now = calc(expiryDate);
      if (now.s !== lastSec) {
        lastSec = now.s;
        setT(now);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [expiryDate]);

  if (!t)
    return (
      <div className="h-8 flex items-center justify-center gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-1 h-4 bg-emerald-800 animate-pulse rounded-full"
            style={{ animationDelay: `${i * 75}ms` }}
          />
        ))}
      </div>
    );

  return (
    <div className="flex justify-between gap-1">
      {[
        { v: t.d, l: "d" },
        { v: t.h, l: "h" },
        { v: t.m, l: "m" },
        { v: t.s, l: "s" },
      ].map((seg, i) => (
        <div
          key={i}
          className="flex-1 flex flex-col items-center bg-white/5 rounded-[.4rem] py-1 border border-white/5"
        >
          <span className="text-[11px] font-black text-white leading-none">
            {seg.v.toString().padStart(2, "00")}
          </span>
          <span className="text-[6px] font-black text-emerald-400 uppercase opacity-50">
            {seg.l}
          </span>
        </div>
      ))}
    </div>
  );
}

function FloatingExpiryWidget({
  user,
  targetEndDate,
  isTrial,
  daysRemaining,
  isCritical,
}: {
  user: any;
  targetEndDate: string | undefined;
  isTrial: boolean;
  daysRemaining: number;
  isCritical: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);

  if (user?.role !== "PROVIDER" || !targetEndDate) return null;

  const dragButtonRef = useRef<HTMLButtonElement>(null)
const [dragBounds, setDragBounds] = useState({ top: 0, bottom: 0 })

  useEffect(() => {
  const updateDragBounds = () => {
    const button = dragButtonRef.current
    if (!button) return

    const rect = button.getBoundingClientRect()

    setDragBounds({
      top: -rect.top,
      bottom: window.innerHeight - rect.bottom,
    })
  }

  updateDragBounds()

  window.addEventListener("resize", updateDragBounds)

  return () => {
    window.removeEventListener("resize", updateDragBounds)
  }
}, [])

  return (
    <div className="fixed bottom-32 lg:bottom-8 right-0 lg:right-0 z-[90] pointer-events-auto">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-14 right-0 w-72 rounded-tl-[2em] rounded-bl-[2em] bg-slate-900 text-white p-5 shadow-2xl border border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${isCritical ? "bg-red-500 animate-ping" : "bg-emerald-400"}`}
                />
                <span className="text-[10px] font-black tracking-widest text-emerald-400">
                  {isTrial
                    ? "Free Trial"
                    : user?.subscription?.planName || "Standard"}{" "}
                  Tier
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-1.5">
                Subscription Expiry Countdown:
              </p>
              <CountdownTimer expiryDate={targetEndDate} />
            </div>

            <div className="text-[10px] text-slate-400 leading-tight">
              Expiry Date:{" "}
              <span className="text-slate-200 font-semibold">
                {new Date(targetEndDate).toLocaleDateString(undefined, {
                  dateStyle: "medium",
                })}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`group relative grid h-12 w-12 place-items-center rounded-full shadow-2xl transition-all duration-300 active:scale-95 ${
          isCritical
            ? "bg-red-600 text-white shadow-red-600/40 ring-4 ring-red-400/30"
            : "bg-emerald-900 text-emerald-300 hover:bg-emerald-800 shadow-emerald-950/40 border border-emerald-700/50"
        }`}
        title="Provider Subscription Expiry Countdown"
      >
        <Clock
          size={20}
          className="transition-transform group-hover:rotate-12"
        />
        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-black font-mono text-slate-950 shadow-md border-2 border-white">
          {daysRemaining}d
        </span>
      </button> */}

      <motion.button
        ref={dragButtonRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        drag="y"
        dragConstraints={dragBounds}
        dragElastic={0}
        dragMomentum={false}
        dragTransition={{ power: 0, timeConstant: 0 }}
        onDragStart={() => {
          // Prevent accidental click while dragging
        }}
        className={`group relative grid h-12 w-12 touch-none cursor-grab active:cursor-grabbing place-items-center rounded-full shadow-2xl transition-colors duration-300 active:scale-95 ${
          isCritical
            ? "bg-red-600 text-white shadow-red-600/40 ring-4 ring-red-400/30"
            : "bg-emerald-900 text-emerald-300 hover:bg-emerald-800 shadow-emerald-950/40 border border-emerald-700/50"
        }`}
        title="Provider Subscription Expiry Countdown"
        aria-label="Provider Subscription Expiry Countdown. Drag vertically to reposition."
      >
        <Clock
          size={20}
          className="transition-transform group-hover:rotate-12"
        />

        <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-black font-mono text-slate-950 shadow-md border-2 border-white">
          {daysRemaining}d
        </span>
      </motion.button>
    </div>
  );
}
