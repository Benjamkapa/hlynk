import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, X } from 'lucide-react'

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
      className="pointer-events-auto fixed inset-0 z-[320] flex items-center justify-center bg-slate-900/40 px-6 py-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Verify Your Identity"
    >
      {/* Outer 3D Neumorphic Card */}
      <div
        className="relative grid w-full max-w-[450px] overflow-hidden rounded-[28px] bg-[#edf1f7] text-slate-800 md:max-w-[660px] md:grid-cols-[200px_1fr]"
        style={{
          boxShadow:
            '18px 22px 44px rgba(15, 23, 42, 0.24), -10px -10px 26px rgba(255, 255, 255, 0.85)',
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close verification"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-[#edf1f7] text-slate-500 transition hover:text-slate-800 active:scale-95"
          style={{
            boxShadow:
              '4px 4px 8px #cfd7e3, -4px -4px 8px #ffffff',
          }}
        >
          <X size={16} />
        </button>

        {/* Left 3D Visual Stage (Desktop only — hidden on small screens) */}
        <div className="relative hidden flex-col justify-between p-4 pb-2 md:flex md:p-5">
          <div
            className="relative flex min-h-[120px] flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#eef2f8] p-4 md:min-h-[260px]"
            style={{
              boxShadow:
                'inset 5px 5px 12px #d6deea, inset -5px -5px 12px #ffffff',
            }}
          >
            {/* Subtle soft concentric halos */}
            <div
              className="pointer-events-none absolute h-36 w-36 rounded-full opacity-55"
              style={{
                boxShadow: 'inset 2px 2px 6px #d5dde9, inset -2px -2px 6px #ffffff',
              }}
            />
            <div
              className="pointer-events-none absolute h-24 w-24 rounded-full opacity-65"
              style={{
                boxShadow: 'inset 2px 2px 5px #d5dde9, inset -2px -2px 5px #ffffff',
              }}
            />

            {verified ? (
              /* Verified 3D Recessed Well + Emerald Check */
              <div
                className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#eef2f8] transition-all duration-300"
                style={{
                  boxShadow:
                    'inset 5px 5px 12px #cfd7e3, inset -5px -5px 12px #ffffff',
                }}
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f4f7fb] text-emerald-500"
                  style={{
                    boxShadow:
                      '4px 4px 10px #d2dae6, -4px -4px 10px #ffffff',
                  }}
                >
                  <Check size={22} strokeWidth={3} />
                </div>
              </div>
            ) : (
              /* Minified 3D Neumorphic Padlock */
              <div className="relative flex flex-col items-center">
                {/* Shackle */}
                <div
                  className="-mb-2 h-6 w-8 rounded-t-full border-[4px] border-[#d3dbe6]"
                  style={{
                    boxShadow:
                      'inset 1px 1px 3px rgba(255,255,255,0.9), 2px 2px 6px rgba(163, 177, 198, 0.45)',
                  }}
                />
                {/* Lock Body */}
                <div
                  className="relative flex h-11 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#f8faff] to-[#e4eaf3]"
                  style={{
                    boxShadow:
                      '7px 8px 16px #c8d1df, -5px -5px 12px #ffffff',
                  }}
                >
                  {/* Tiny blue status LED */}
                  <span
                    className={`absolute right-2 top-1.5 h-1.5 w-1.5 rounded-full ${
                      sending ? 'animate-ping bg-blue-500' : 'bg-blue-500'
                    }`}
                  />
                  {/* Keyhole */}
                  <div className="flex flex-col items-center">
                    <span className="h-2 w-2 rounded-full bg-slate-700 shadow-inner" />
                    <span className="-mt-0.5 h-2 w-1 rounded-b-sm bg-slate-700" />
                  </div>
                </div>
              </div>
            )}

            {/* Left bottom status bar */}
            <div className="mt-auto flex w-full items-center justify-between pt-4 text-[9px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              <span>Secure Access</span>
              <span className="flex items-center gap-1 normal-case tracking-normal text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Protected
              </span>
            </div>
          </div>
        </div>

        {/* Right Panel: Magnified 6-Digit 3D Inputs + Pill CTA */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-col justify-center px-6 pb-7 pt-7 sm:px-7 md:py-8 md:pl-3 md:pr-8"
        >
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-600/80">
            Authentication
          </span>

          <h2 className="mt-1 text-2xl font-bold leading-tight tracking-tight text-slate-800 sm:text-[26px]">
            Verify Your Identity
          </h2>

          <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-[13px]">
            {sending
              ? 'Sending 6-digit code to your email...'
              : maskedEmail
                ? `Enter the 6-digit code sent to ${maskedEmail}.`
                : 'Enter the 6-digit verification code from your email.'}
          </p>

          {errorMessage && (
            <p className="mt-2.5 text-xs font-medium text-red-600">
              {errorMessage}
            </p>
          )}

          {/* Square 6 3D Neumorphic Digit Inputs */}
          <div className="mt-5 flex items-center justify-center gap-2 sm:gap-2.5">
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
                className="aspect-square w-11 shrink-0 touch-manipulation rounded-xl bg-[#f3f6fb] text-center text-lg font-extrabold text-slate-900 outline-none transition focus:ring-2 focus:ring-blue-500/70 disabled:opacity-75 sm:w-12 sm:text-xl"
                style={{
                  boxShadow: digit
                    ? 'inset 3px 3px 7px #c8d2e0, inset -3px -3px 7px #ffffff'
                    : '5px 5px 11px #c8d2e0, -4px -4px 10px #ffffff',
                }}
              />
            ))}
          </div>

          {/* 3D Pill Verify Button */}
          <button
            type="submit"
            disabled={code.length < 6 || verifying || sending || verified}
            className={`mt-6 h-12 w-full rounded-full text-xs font-bold uppercase tracking-[0.16em] transition active:scale-[0.99] disabled:cursor-not-allowed sm:h-[52px] ${
              verified
                ? 'bg-[#edf1f7] text-emerald-600'
                : 'bg-[#edf1f7] text-blue-600 hover:text-blue-700 disabled:text-slate-400'
            }`}
            style={{
              boxShadow:
                verified
                  ? 'inset 3px 3px 7px #cfd7e3, inset -3px -3px 7px #ffffff'
                  : '7px 7px 15px #cfd7e3, -6px -6px 14px #ffffff',
            }}
          >
            {verified
              ? 'Access Verified'
              : verifying
                ? 'Verifying...'
                : 'Verify Access'}
          </button>

          {/* Minimal footer row */}
          <div className="mt-4 space-y-1.5">
            <p
              className={`text-[11px] font-medium ${
                verified ? 'text-emerald-600' : 'text-slate-400'
              }`}
            >
              {verified
                ? '✓ Access verified successfully'
                : 'Protected by secure verification'}
            </p>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {verified ? 'Unlocked' : `Code expires in ${mm}:${ss}`}
              </span>
              {!verified && (
                <button
                  type="button"
                  disabled={sending}
                  onClick={handleResendClick}
                  className="font-bold text-sm tracking-wider text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  {sending ? 'Sending...' : 'Resend Code'}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}
