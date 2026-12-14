import React, { Component, ErrorInfo, ReactNode } from 'react'
import { RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  busy: boolean
}

/* Self-contained styles, so the error screen still renders if the app's own CSS fails.
   Palette: emerald and white. */
const CSS = `
.hl-eb{
  --bg:#F3F8F5; --hi:#FFFFFF; --lo:rgba(13,74,62,.17);
  --ink:#0D3B32; --muted:#6B8A80; --brand:#0D4A3E; --glow:#10B981;
  --line:rgba(13,74,62,.09); --disc-a:#FFFFFF; --disc-b:#DDEBE4;
  --sheen:rgba(255,255,255,.85); --sheen2:rgba(13,74,62,.12);
  --raise:10px 10px 24px var(--lo),-10px -10px 24px var(--hi);
  --raise-s:6px 6px 14px var(--lo),-6px -6px 14px var(--hi);
  --raise-l:18px 18px 44px var(--lo),-18px -18px 44px var(--hi);
  --inset:inset 6px 6px 12px var(--lo),inset -6px -6px 12px var(--hi);
  --inset-s:inset 3px 3px 6px var(--lo),inset -3px -3px 6px var(--hi);
  --inset-l:inset 10px 10px 22px var(--lo),inset -10px -10px 22px var(--hi);
  min-height:100vh; display:grid; place-items:center; padding:28px 16px; background:var(--bg); color:var(--ink);
  font-family:'DM Sans','Poppins',system-ui,-apple-system,'Segoe UI',sans-serif; box-sizing:border-box;
}
.hl-eb *{box-sizing:border-box;margin:0;padding:0}
.hl-eb button{font-family:inherit;-webkit-tap-highlight-color:transparent}
.hl-stage{width:min(860px,100%);display:grid;grid-template-columns:1fr 1fr;gap:26px;padding:22px;border-radius:38px;background:var(--bg);box-shadow:var(--raise-l)}
.hl-art{position:relative;min-height:400px;border-radius:32px;box-shadow:var(--inset-l);display:grid;place-items:center;overflow:hidden}
.hl-ring{position:absolute;left:50%;top:50%;border-radius:50%;border:1px solid var(--line);transform:translate(-50%,-50%)}
.is-busy .hl-ring{animation:hl-pulse 1.6s ease-in-out infinite}
@keyframes hl-pulse{0%,100%{opacity:.45;transform:translate(-50%,-50%) scale(1)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.04)}}
@keyframes hl-spin{to{transform:rotate(360deg)}}
.hl-disc{position:relative;width:min(240px,62%);aspect-ratio:1;border-radius:50%;background:linear-gradient(145deg,var(--disc-a),var(--disc-b));box-shadow:16px 16px 34px var(--lo),-14px -14px 30px var(--hi)}
.hl-grooves,.hl-sheen{position:absolute;inset:7%;border-radius:50%}
.hl-grooves{background:repeating-radial-gradient(circle,transparent 0 5px,var(--line) 5px 6px)}
.hl-sheen{background:conic-gradient(transparent 0 18%,var(--sheen) 24%,transparent 32% 68%,var(--sheen2) 76%,transparent 84%);animation:hl-spin 9s linear infinite}
.is-busy .hl-sheen{animation-duration:1.2s}
.hl-dot{position:absolute;right:12%;top:16%;width:9px;height:9px;border-radius:50%;background:var(--glow);box-shadow:0 0 10px var(--glow)}
.hl-hub{position:absolute;inset:30%;border-radius:50%;background:linear-gradient(145deg,var(--disc-a),var(--disc-b));box-shadow:var(--raise-s);display:grid;place-items:center}
.hl-hubbtn{width:68%;aspect-ratio:1;border:0;border-radius:50%;background:var(--bg);box-shadow:var(--inset);color:var(--brand);display:grid;place-items:center;cursor:pointer;transition:box-shadow .2s,color .2s}
.hl-hubbtn:active{box-shadow:var(--inset-s)}
.hl-hubbtn:disabled{cursor:default}
.hl-hubbtn svg{width:42%;height:42%}
.is-busy .hl-hubbtn{color:var(--glow)}
.is-busy .hl-hubbtn svg{animation:hl-spin .9s linear infinite}
.hl-foot{position:absolute;left:26px;right:26px;bottom:20px;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--muted)}
.hl-foot b{font-weight:500;letter-spacing:.3em}
.hl-foot span{display:flex;align-items:center;gap:8px}
.hl-foot i{width:7px;height:7px;border-radius:50%;background:var(--glow)}

.hl-panel{display:flex;flex-direction:column;justify-content:center;padding:20px 16px 20px 8px}
.hl-eb h1{font-size:clamp(34px,4.6vw,48px);line-height:1.05;font-weight:700;letter-spacing:-.025em;color:var(--ink)}
.hl-desc{margin-top:14px;font-size:13px;line-height:1.7;color:var(--muted)}
.hl-pill{width:100%;height:54px;margin-top:30px;border:0;border-radius:27px;background:var(--bg);box-shadow:var(--raise);font-size:12px;font-weight:700;letter-spacing:.24em;color:var(--brand);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;transition:box-shadow .25s,color .25s}
.hl-pill:active,.is-busy .hl-pill{box-shadow:var(--inset)}
.is-busy .hl-pill{color:var(--glow);cursor:default}
.hl-status{margin-top:14px;min-height:19px;font-size:12px;color:var(--glow)}
.hl-eb button:focus-visible{outline:2px solid var(--glow);outline-offset:3px}
@media (max-width:760px){
  .hl-stage{grid-template-columns:1fr;padding:16px;border-radius:30px}
  .hl-art{min-height:300px}
  .hl-panel{padding:6px 8px 12px}
}
@media (prefers-reduced-motion:reduce){.hl-sheen,.is-busy .hl-ring,.is-busy .hl-hubbtn svg{animation:none}}
`

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    busy: false,
  }

  public static getDerivedStateFromError(): Partial<State> {
    return { hasError: true }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[hlynk ErrorBoundary caught error]:', error, errorInfo)
  }

  private handleReload = () => {
    if (this.state.busy) return
    this.setState({ busy: true })
    // Short pause so the disc visibly spins up before the page refreshes
    window.setTimeout(() => {
      // Clear potentially corrupted transient session caches and reload
      try {
        sessionStorage.clear()
      } catch (_) {}
      window.location.reload()
    }, 450)
  }

  public render() {
    if (!this.state.hasError) return this.props.children

    const { busy } = this.state

    return (
      <div className="hl-eb" role="alert">
        <style>{CSS}</style>

        <section className={`hl-stage ${busy ? 'is-busy' : ''}`}>
          <div className="hl-art">
            <span className="hl-ring" style={{ width: 290, height: 290 }} />
            <span className="hl-ring" style={{ width: 390, height: 390, animationDelay: '.3s' }} />
            <span className="hl-ring" style={{ width: 490, height: 490, animationDelay: '.6s' }} />

            <div className="hl-disc">
              <div className="hl-grooves" />
              <div className="hl-sheen" />
              <span className="hl-dot" />
              <div className="hl-hub">
                <button
                  type="button"
                  className="hl-hubbtn"
                  onClick={this.handleReload}
                  disabled={busy}
                  aria-label="Refresh"
                >
                  <RefreshCw />
                </button>
              </div>
            </div>

            <div className="hl-foot">
              <b>HLYNK</b>
              <span>
                <i />
                {busy ? 'Refreshing' : 'Paused'}
              </span>
            </div>
          </div>

          <div className="hl-panel">
            <h1>Let&apos;s refresh</h1>
            <p className="hl-desc">Something interrupted this page.</p>

            <button type="button" className="hl-pill" onClick={this.handleReload} disabled={busy}>
              <RefreshCw size={14} />
              {busy ? 'REFRESHING' : 'REFRESH'}
            </button>

            <p className="hl-status" aria-live="polite">
              {busy ? '✓ One moment…' : ''}
            </p>
          </div>
        </section>
      </div>
    )
  }
}









// import React, { Component, ErrorInfo, ReactNode } from 'react'
// import { Sparkles, RefreshCw, Home, ChevronDown, ChevronUp } from 'lucide-react'

// interface Props {
//   children: ReactNode
// }

// interface State {
//   hasError: boolean
//   error: Error | null
//   showDetails: boolean
// }

// export default class ErrorBoundary extends Component<Props, State> {
//   public state: State = {
//     hasError: false,
//     error: null,
//     showDetails: false,
//   }

//   public static getDerivedStateFromError(error: Error): Partial<State> {
//     return { hasError: true, error }
//   }

//   public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
//     console.error('[hlynk ErrorBoundary caught error]:', error, errorInfo)
//   }

//   private handleReload = () => {
//     // Clear potentially corrupted transient session caches and reload
//     try {
//       sessionStorage.clear()
//     } catch (_) {}
//     window.location.reload()
//   }

//   private handleGoHome = () => {
//     window.location.href = '/'
//   }

//   public render() {
//     if (this.state.hasError) {
//       return (
//         <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FAFBF7] p-5 text-slate-800">
//           {/* Soft multicolored pastel background accents */}
//           <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#C8F3DC]/60 blur-3xl" />
//           <div className="pointer-events-none absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-[#CBE6FF]/70 blur-3xl" />
//           <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#FCE8B2]/60 blur-3xl" />

//           <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-[#FFFDF8] shadow-xl shadow-emerald-950/5">
//             {/* Multicolored pastel top ribbon */}
//             <div className="grid h-2.5 grid-cols-4">
//               <div className="bg-[#C8F3DC]" />
//               <div className="bg-[#CBE6FF]" />
//               <div className="bg-[#FCE8B2]" />
//               <div className="bg-[#FCEFD9]" />
//             </div>

//             <div className="p-7 sm:p-8 text-center">
//               {/* Happy clustered pastel icon badge */}
//               <div className="mx-auto mb-5 flex w-fit items-center gap-1.5 rounded-2xl bg-[#FCEFD9] px-4 py-3 shadow-xs">
//                 <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8F3DC] text-[#0D4A3E]">
//                   <Sparkles size={20} />
//                 </span>
//                 <div className="flex flex-col gap-1">
//                   <span className="h-2.5 w-6 rounded-full bg-[#CBE6FF]" />
//                   <span className="h-2.5 w-4 rounded-full bg-[#FCE8B2]" />
//                 </div>
//               </div>

//               <h2 className="mt-3 font-serif text-2xl tracking-tight text-slate-900">
//                 Oops, let&apos;s freshen this page
//               </h2>

//               <p className="mt-2 text-xs leading-relaxed text-slate-500">
//                 A brief hiccup occurred while loading thcreen — usually from a new app update or a momentary network blink.
//               </p>

//               {/* Action buttons */}
//               <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
//                 <button
//                   type="button"
//                   onClick={this.handleReload}
//                   className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0D4A3E] px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#09382F] active:scale-[0.98]"
//                 >
//                   <RefreshCw size={14} />
//                   Reload App
//                 </button>

//                 <button
//                   type="button"
//                   onClick={this.handleGoHome}
//                   className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#CBE6FF] px-5 py-3 text-xs font-bold text-sky-950 transition hover:brightness-95 active:scale-[0.98]"
//                 >
//                   <Home size={14} />
//                   Back to Home
//                 </button>
//               </div>

//               {/* Subtle optional error detail toggle */}
//               {this.state.error?.message && (
//                 <div className="mt-5 border-t border-slate-100 pt-4 text-left">
//                   <button
//                     type="button"
//                     onClick={() =>
//                       this.setState((prev) => ({ showDetails: !prev.showDetails }))
//                     }
//                     className="mx-auto flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-600"
//                   >
//                     {this.state.showDetails ? (
//                       <>
//                         Hide details <ChevronUp size={13} />
//                       </>
//                     ) : (
//                       <>
//                         View technical note <ChevronDown size={13} />
//                       </>
//                     )}
//                   </button>

//                   {this.state.showDetails && (
//                     <p className="mt-2.5 break-words rounded-xl bg-[#FCEFD9]/70 px-3 py-2 font-mono text-[11px] text-amber-950">
//                       {this.state.error.message}
//                     </p>
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       )
//     }

//     return this.props.children
//   }
// }
