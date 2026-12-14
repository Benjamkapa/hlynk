import { useEffect, useState } from 'react'
import { Mail, ShieldCheck, X, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { authApi } from '../../lib/api/auth'
import { getErrorMessage } from '../../lib/utils/error'
import { ButtonLoader } from './InlineLoader'

const STORAGE_KEY_PREFIX = 'hlynk_settings_otp_unlock_'

// Single-use in-memory handoff so verifying in ProviderLayout doesn't double-prompt
// during the immediate navigation to /dashboard/settings, without persisting across visits or logouts.
let oneTimePass: { userId: string; expiresAt: number } | null = null

export function grantOneTimeSettingsPass(userId?: string) {
  if (!userId) return
  oneTimePass = { userId, expiresAt: Date.now() + 60_000 }
}

export function consumeOneTimeSettingsPass(userId?: string): boolean {
  if (!userId || !oneTimePass) return false
  const valid =
    String(oneTimePass.userId) === String(userId) &&
    Date.now() <= oneTimePass.expiresAt
  oneTimePass = null
  return valid
}

export function isSettingsOtpUnlocked(_userId?: string): boolean {
  return false
}

export function markSettingsOtpUnlocked(userId?: string, _expiresAt?: number) {
  grantOneTimeSettingsPass(userId)
}

export function clearSettingsOtpUnlock(userId?: string) {
  oneTimePass = null
  try {
    if (userId) {
      sessionStorage.removeItem(`${STORAGE_KEY_PREFIX}${userId}`)
    }
    for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
      const key = sessionStorage.key(i)
      if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
        sessionStorage.removeItem(key)
      }
    }
  } catch {
    // ignore
  }
}

interface SettingsOtpModalProps {
  isOpen: boolean
  userId?: string
  email?: string
  sectionLabel?: string
  onVerified: () => void
  onClose: () => void
}

export default function SettingsOtpModal({
  isOpen,
  userId,
  email,
  sectionLabel = 'Account & Payment Settings',
  onVerified,
  onClose,
}: SettingsOtpModalProps) {
  const [otpToken, setOtpToken] = useState('')
  const [maskedEmail, setMaskedEmail] = useState(email || '')
  const [otp, setOtp] = useState('')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const sendCode = async () => {
    setSending(true)
    setSendError(null)
    try {
      const res = await authApi.sendSettingsOtp()
      setOtpToken(res?.data?.otpToken || '')
      if (res?.data?.maskedEmail) setMaskedEmail(res.data.maskedEmail)
      toast.success(res?.data?.message || 'Verification code sent to your email')
    } catch (err: any) {
      const msg = getErrorMessage(err) || 'Failed to send verification email'
      setSendError(msg)
      toast.error(msg)
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      setOtp('')
      setOtpToken('')
      void sendCode()
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleanOtp = otp.trim()
    if (cleanOtp.length < 6 || !otpToken) {
      toast.error('Please enter the 6-digit code sent to your email.')
      return
    }
    setVerifying(true)
    try {
      const res = await authApi.verifySettingsOtp({ otpToken, otp: cleanOtp })
      markSettingsOtpUnlocked(userId, res?.data?.unlockExpiresAt)
      toast.success('Email verified')
      onVerified()
    } catch (err: any) {
      toast.error(getErrorMessage(err) || 'Invalid verification code')
    } finally {
      setVerifying(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-[#FFFDF8] shadow">
        <div className="grid h-2 grid-cols-4">
          <div className="bg-[#C8F3DC]" />
          <div className="bg-[#CBE6FF]" />
          <div className="bg-[#FCE8B2]" />
          <div className="bg-[#FCEFD9]" />
        </div>

        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C8F3DC] text-[#0D4A3E]">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Verify your email
              </h3>
              <p className="text-xs text-slate-500">
                Required to open {sectionLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleVerify} className="space-y-4 p-6">
          <div className="flex items-center gap-3 rounded bg-[#CBE6FF]/50 px-4 py-3 text-xs text-sky-950">
            <Mail size={16} className="shrink-0" />
            <span>
              {sending
                ? 'Sending 6-digit verification code...'
                : sendError
                  ? sendError
                  : `We sent a 6-digit code to ${maskedEmail || 'your account email'}.`}
            </span>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              6-Digit Email Code
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center font-mono text-xl font-bold tracking-[0.35em] text-[#0D4A3E] outline-none focus:border-[#0D4A3E] focus:ring-4 focus:ring-[#C8F3DC]/60"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              disabled={sending}
              onClick={() => void sendCode()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D4A3E] hover:underline disabled:opacity-50"
            >
              <RefreshCw size={12} className={sending ? 'animate-spin' : ''} />
              Resend code
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={verifying || sending || otp.length < 6}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D4A3E] px-5 py-2 text-xs font-bold text-white hover:bg-[#09382F] disabled:opacity-50"
              >
                {verifying && <ButtonLoader size={13} />}
                Verify &amp; Open
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
