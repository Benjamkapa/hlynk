import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Sparkles, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
  showDetails: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    showDetails: false,
  }

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[hlynk ErrorBoundary caught error]:', error, errorInfo)
  }

  private handleReload = () => {
    // Clear potentially corrupted transient session caches and reload
    try {
      sessionStorage.clear()
    } catch (_) {}
    window.location.reload()
  }

  private handleGoHome = () => {
    window.location.href = '/'
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAFBF7] p-5 text-slate-800">
          {/* Soft multicolored pastel background accents */}
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#C8F3DC]/60 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-[#CBE6FF]/70 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#FCE8B2]/60 blur-3xl" />

          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-[#FFFDF8] shadow-xl shadow-emerald-950/5">
            {/* Multicolored pastel top ribbon */}
            <div className="grid h-2.5 grid-cols-4">
              <div className="bg-[#C8F3DC]" />
              <div className="bg-[#CBE6FF]" />
              <div className="bg-[#FCE8B2]" />
              <div className="bg-[#FCEFD9]" />
            </div>

            <div className="p-7 sm:p-8 text-center">
              {/* Happy clustered pastel icon badge */}
              <div className="mx-auto mb-5 flex w-fit items-center gap-1.5 rounded-2xl bg-[#FCEFD9] px-4 py-3 shadow-xs">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8F3DC] text-[#0D4A3E]">
                  <Sparkles size={20} />
                </span>
                <div className="flex flex-col gap-1">
                  <span className="h-2.5 w-6 rounded-full bg-[#CBE6FF]" />
                  <span className="h-2.5 w-4 rounded-full bg-[#FCE8B2]" />
                </div>
              </div>

              <span className="inline-block rounded-full bg-[#C8F3DC] px-3 py-1 text-[11px] font-semibold text-emerald-950">
                Quick refresh needed
              </span>

              <h2 className="mt-3 font-serif text-2xl tracking-tight text-slate-900">
                Oops, let&apos;s freshen this page
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                A brief hiccup occurred while loading this screen — usually from a new app update or a momentary network blink.
              </p>

              {/* Action buttons */}
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={this.handleReload}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0D4A3E] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#09382F] active:scale-[0.98]"
                >
                  <RefreshCw size={14} />
                  Reload App
                </button>

                <button
                  type="button"
                  onClick={this.handleGoHome}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#CBE6FF] px-5 py-3 text-xs font-bold text-sky-950 transition hover:brightness-95 active:scale-[0.98]"
                >
                  <Home size={14} />
                  Back to Home
                </button>
              </div>

              {/* Subtle optional error detail toggle */}
              {this.state.error?.message && (
                <div className="mt-5 border-t border-slate-100 pt-4 text-left">
                  <button
                    type="button"
                    onClick={() =>
                      this.setState((prev) => ({ showDetails: !prev.showDetails }))
                    }
                    className="mx-auto flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-600"
                  >
                    {this.state.showDetails ? (
                      <>
                        Hide details <ChevronUp size={13} />
                      </>
                    ) : (
                      <>
                        View technical note <ChevronDown size={13} />
                      </>
                    )}
                  </button>

                  {this.state.showDetails && (
                    <p className="mt-2.5 break-words rounded-xl bg-[#FCEFD9]/70 px-3 py-2 font-mono text-[11px] text-amber-950">
                      {this.state.error.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
