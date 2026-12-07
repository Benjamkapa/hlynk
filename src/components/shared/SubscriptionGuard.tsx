import React, { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../lib/auth/AuthContext'
import { useQuery } from '@tanstack/react-query'
import { subscriptionsApi } from '../../lib/api/providers'
import { AlertCircle, CreditCard } from 'lucide-react'
import InlineLoader from './InlineLoader'
import CompletePhoneModal from './CompletePhoneModal'

export default function SubscriptionGuard({ children }: { children?: React.ReactNode }) {
  const { user, isLoading: authLoading, patchUser } = useAuth()
  const location = useLocation()

  const { data: subResponse, isLoading: subLoading } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: subscriptionsApi.getMe,
    enabled: !!user && user.role !== 'SUPER_ADMIN',
    retry: 1,
    refetchInterval: 60000
  })

  // Sync live subscription updates from /subscriptions/me into AuthContext so FeatureGate unlocks immediately
  useEffect(() => {
    const live = subResponse?.data
    if (!live || !user) return
    const prev = user.subscription
    const changed =
      !prev ||
      prev.planName !== live.planName ||
      String(prev.status) !== String(live.status) ||
      prev.endDate !== live.endDate ||
      prev.trialEndDate !== live.trialEndDate ||
      prev.customMonthlyPrice !== live.customMonthlyPrice
    if (changed) {
      patchUser({ subscription: live })
    }
  }, [subResponse?.data, user, patchUser])

  // Priority 1: Live subscription data from /subscriptions/me (falls back to AuthUser snapshot)
  const subscription = subResponse?.data || user?.subscription
  
  if (authLoading || (subLoading && !user?.subscription)) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <InlineLoader size="xl" message="Verifying Subscription..." />
      </div>
    )
  }

  // Super Admins bypass everything
  if (user?.role === 'SUPER_ADMIN') return <>{children || <Outlet />}</>

  // Use the prioritized subscription object

  
  const now = new Date().getTime()
  const endDate = subscription?.endDate ? new Date(subscription.endDate).getTime() : null
  const trialEndDateMs = subscription?.trialEndDate ? new Date(subscription.trialEndDate).getTime() : null

  const isPastEndDate = endDate ? endDate < now : false
  const isPastGracePeriod = endDate ? (endDate + (24 * 60 * 60 * 1000)) < now : false

  const statusNum = Number(subscription?.status)
  const planName = String(subscription?.planName || '').toUpperCase()
  // isTrial is true when:
  //   status = 2  (old trial status code from activate_trial.js)
  //   planName = 'TRIAL'  (set by trial:extend script — status stays 0/ACTIVE)
  const isTrial = statusNum === 2 || planName === 'TRIAL'
  // For trial expiry: use endDate (set by trial:extend) or trialEndDate (set by activate_trial)
  const trialExpiry = trialEndDateMs ?? endDate
  const isTrialExpired = isTrial ? (trialExpiry ? trialExpiry < now : false) : false

  // Account is completely locked if:
  // - status=1 (EXPIRED), OR
  // - NOT on trial and past the 24h grace period after endDate, OR
  // - on trial and trialExpiry has passed
  const lockedOut = (statusNum === 1) || (!isTrial && isPastGracePeriod) || (isTrial && isTrialExpired)
  
  // They are in grace period if past end date but NOT past grace period (and not a trial)
  const inGracePeriod = isPastEndDate && !isPastGracePeriod && !isTrial

  // If locked out and not already on the subscription page, redirect
  if (lockedOut && !location.pathname.includes('/dashboard/subscription')) {
    return <Navigate to="/dashboard/subscription" state={{ lockedOut: true }} replace />
  }

  // If no subscription at all (rare), redirect
  if (!subscription && !location.pathname.includes('/dashboard/subscription')) {
    return <Navigate to="/dashboard/subscription" replace />
  }

  return (
    <>
      <CompletePhoneModal />
      {inGracePeriod && !location.pathname.includes('/dashboard/subscription') && (
        <div className="bg-red-600 text-white px-4 py-3 flex items-center justify-center gap-3 relative z-50 animate-in slide-in-from-top-full shadow-md">
          <AlertCircle size={18} className="animate-pulse" />
          <p className="text-xs font-bold">
            GRACE PERIOD: Your subscription has expired. You have less than 24 hours to renew before your account is locked.
          </p>
          <a href="/dashboard/subscription" className="ml-4 px-3 py-1 bg-white text-red-600 rounded-md text-[10px] font-black uppercase tracking-widest hover:bg-red-50">
            Renew Now
          </a>
        </div>
      )}
      {children || <Outlet />}
    </>
  )
}

export function SubscriptionExpiredBanner({ expired }: { expired?: boolean }) {
  const location = useLocation()
  const isExpiredPage = location.pathname.includes('/dashboard/subscription')
  
  if (!isExpiredPage || !expired) return null

  return (
    <div className="mb-8 bg-red-50 border-2 border-red-100 p-6 rounded-2xl flex items-center gap-6 animate-in slide-in-from-top-4 duration-500">
      <div className="h-12 w-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 shadow-sm">
        <AlertCircle size={24} />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-black text-red-900 leading-none mb-1">Access Restricted: Subscription Expired</h3>
        <p className="text-sm text-red-700 font-medium opacity-80">Your plan has expired. Please choose a package below to restore full access to your business portal.</p>
      </div>
      {/* <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">
        <CreditCard size={14} /> Action Required
      </div> */}
    </div>
  )
}
