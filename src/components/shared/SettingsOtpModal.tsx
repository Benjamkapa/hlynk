import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { authApi } from '../../lib/api/auth'
import { getErrorMessage } from '../../lib/utils/error'
import NeumorphicOtpModal from './NeumorphicOtpModal'

const STORAGE_KEY_PREFIX = 'hlynk_settings_otp_unlock_'

// Single-use in-memory handoff so verifying in ProviderLayout doesn't double-prompt
// during the immediate navigation to /dashboard/settings, without persisting across visits or logouts.
let oneTimePass: { userId: string; expiresAt: number } | null = null

export function grantOneTimeSettingsPass(userId?: string) {
  if (!userId) return
  oneTimePass = { userId, expiresAt: Date.now() + 8_000 }
}

export function consumeOneTimeSettingsPass(userId?: string): boolean {
  if (!userId || !oneTimePass) return false
  const valid =
    String(oneTimePass.userId) === String(userId) &&
    Date.now() <= oneTimePass.expiresAt
  if (!valid) {
    oneTimePass = null
  }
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
  onVerified,
  onClose,
}: SettingsOtpModalProps) {
  const [otpToken, setOtpToken] = useState('')
  const [maskedEmail, setMaskedEmail] = useState(email || '')
  const [sending, setSending] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const sendCode = async () => {
    setSending(true)
    setSendError(null)
    try {
      const res = await authApi.sendSettingsOtp()
      setOtpToken(res?.data?.otpToken || '')
      if (res?.data?.maskedEmail) setMaskedEmail(res.data.maskedEmail)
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
      setOtpToken('')
      setVerified(false)
      void sendCode()
    }
  }, [isOpen])

  const handleVerify = async (code: string) => {
    if (!otpToken) {
      toast.error('Please wait for the verification code or resend.')
      return
    }
    setVerifying(true)
    setSendError(null)
    try {
      const res = await authApi.verifySettingsOtp({ otpToken, otp: code })
      markSettingsOtpUnlocked(userId, res?.data?.unlockExpiresAt)
      setVerified(true)
      window.setTimeout(() => {
        onVerified()
      }, 650)
    } catch (err: any) {
      const msg = getErrorMessage(err) || 'Invalid verification code'
      setSendError(msg)
      toast.error(msg)
    } finally {
      setVerifying(false)
    }
  }

  return (
    <NeumorphicOtpModal
      isOpen={isOpen}
      maskedEmail={maskedEmail}
      sending={sending}
      verifying={verifying}
      verified={verified}
      errorMessage={sendError}
      expiresInSeconds={600}
      onVerify={handleVerify}
      onResend={sendCode}
      onClose={onClose}
    />
  )
}
