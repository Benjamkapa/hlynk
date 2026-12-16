import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Lock, X } from 'lucide-react'

interface NeumorphicOtpModalProps {
  isOpen: boolean
  maskedEmail?: string
  sending?: boolean
  verifying?: boolean
  verified?: boolean
  errorMessage?: string | null
  expiresInSeconds?: number
  onVerify: (code: string) => void | Promise<void>
  onResend: () => void | Promise<void>
  onClose: () => void
}

export default function NeumorphicOtpModal({
  isOpen,
  maskedEmail,
  sending = false,
  verifying = false,
  verified = false,
  errorMessage = null,
  expiresInSeconds = 600,
  onVerify,
  onResend,
  onClose,
}: NeumorphicOtpModalProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [secondsLeft, setSecondsLeft] = useState(expiresInSeconds)
  const inputRefs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (!isOpen) return
    setDigits(['', '', '', '', '', ''])
    setSecondsLeft(expiresInSeconds)
    const focusTimer = window.setTimeout(() => {
      inputRefs.current[0]?.focus()
    }, 60)
    return () => window.clearTimeout(focusTimer)
  }, [isOpen, expiresInSeconds])

  useEffect(() => {
    if (!isOpen || verified) return
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(interval)
  }, [isOpen, verified])

  if (!isOpen) return null

  const code = digits.join('')
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')

  const handleDigitChange = (index: number, rawVal: string) => {
    const clean = rawVal.replace(/\D/g, '')
    if (!clean) {
      setDigits((prev) => {
        const next = [...prev]
        next[index] = ''
        return next
      })
      return
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split('')
      const next = ['', '', '', '', '', '']
      chars.forEach((ch, idx) => {
        next[idx] = ch
      })
      setDigits(next)
      const nextFocus = Math.min(chars.length, 5)
      inputRefs.current[nextFocus]?.focus()
      return
    }

    setDigits((prev) => {
      const next = [...prev]
      next[index] = clean
      return next
    })
    if (index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) return
    const next = ['', '', '', '', '', '']
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch
    })
    setDigits(next)
    inputRefs.current[Math.min(pasted.length, 5)]?.focus()
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (code.length < 6 || verifying || sending || verified) return
    void onVerify(code)
  }

  const handleResendClick = () => {
    if (sending || verified) return
    setDigits(['', '', '', '', '', ''])
    setSecondsLeft(expiresInSeconds)
    void onResend()
    window.setTimeout(() => inputRefs.current[0]?.focus(), 80)
  }

  return createPortal(
    <div
      className="pointer-events-auto fixed inset-0 z-[320] flex items-center justify-center bg-emerald-950/35 px-6 py-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Verify your identity"
    >
      {/* Centered 3D Emerald-Shadowed Card (matches StayPage Store Unavailable modal) */}
      <div
        className="relative w-full max-w-[480px] rounded-[28px] px-4 py-7 text-center text-slate-900 sm:px-7"
        style={{
          background: 'linear-gradient(145deg, #f3f8f6, #e5eeeb)',
          boxShadow:
            '16px 20px 40px rgba(13, 74, 62, 0.24), -10px -10px 24px rgba(255, 255, 255, 0.88)',
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close verification"
          className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-[#eaf1ee] text-slate-500 transition hover:text-[#0D4A3E] active:scale-95"
          style={{
            boxShadow:
              '4px 4px 8px rgba(13, 74, 62, 0.14), -4px -4px 8px rgba(255, 255, 255, 0.94)',
          }}
        >
          <X size={15} />
        </button>

        {/* Simple Recessed 3D Icon Well */}
        <div
          className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e7efec] text-[#0D4A3E]"
          style={{
            boxShadow:
              'inset 5px 5px 10px rgba(13, 74, 62, 0.16), inset -5px -5px 10px rgba(255, 255, 255, 0.95)',
          }}
        >
          {verified ? <Check size={24} strokeWidth={2.75} /> : <Lock size={23} />}
        </div>

        <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-950">
          {verified ? 'Verified' : 'Verify your identity'}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {sending
            ? 'Sending 6-digit code to your email…'
            : maskedEmail
              ? `Enter the 6-digit code sent to ${maskedEmail}.`
              : 'Enter the 6-digit code from your email.'}
        </p>

        {errorMessage && (
          <p className="mt-2 text-xs font-semibold text-rose-600">
            {errorMessage}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6">
          {/* Larger, Well-Spaced Square 6 3D Digit Inputs */}
          <div className="flex items-center justify-center gap-1.5 sm:gap-3">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el
                }}
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                maxLength={6}
                value={digit}
                disabled={verified}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                aria-label={`Digit ${idx + 1}`}
                className="aspect-square w-14 shrink-0 touch-manipulation rounded-2xl bg-[#f3f8f6] text-center text-2xl font-extrabold text-slate-950 outline-none transition focus:ring-2 focus:ring-[#0D4A3E]/50 disabled:opacity-75 sm:w-16 sm:text-3xl"
                style={{
                  boxShadow: digit
                    ? 'inset 3px 3px 7px rgba(13, 74, 62, 0.18), inset -3px -3px 7px rgba(255, 255, 255, 0.96)'
                    : '5px 5px 11px rgba(13, 74, 62, 0.16), -4px -4px 10px rgba(255, 255, 255, 0.96)',
                }}
              />
            ))}
          </div>

          {/* Primary 3D Emerald Pill Button */}
          <button
            type="submit"
            disabled={code.length < 6 || verifying || sending || verified}
            className="mt-6 w-full rounded-full px-5 py-3 text-sm font-semibold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-55"
            style={{
              background: 'linear-gradient(145deg, #136151, #0D4A3E)',
              boxShadow:
                '6px 8px 16px rgba(13, 74, 62, 0.34), -4px -4px 10px rgba(255, 255, 255, 0.72), inset 1px 1px 2px rgba(255, 255, 255, 0.18)',
            }}
          >
            {verified
              ? 'Access Verified'
              : verifying
                ? 'Verifying...'
                : 'Verify Access'}
          </button>

          {/* Minimal footer row */}
          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-slate-400">
              {verified ? 'Unlocked' : `Expires in ${mm}:${ss}`}
            </span>
            {!verified && (
              <button
                type="button"
                disabled={sending}
                onClick={handleResendClick}
                className="font-semibold text-[#0D4A3E] hover:underline disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Resend code'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
