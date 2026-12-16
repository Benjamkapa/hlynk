import React, { Component, ErrorInfo, ReactNode } from "react";
import { RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  busy: boolean;
  showDetails: boolean;
  errorMessage: string;
}

/* Self-contained styles so the error screen still renders if app CSS fails.
   Uses unique .hl-eb-* class names to avoid collisions with index.css (.hl-card, .hl-btn-primary). */
const CSS = `
.hl-eb {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 20px 24px;
  background: radial-gradient(circle at 12% 10%, #f4faf7 0%, #eaf1ee 48%, #e2ebe7 100%);
  color: #0f172a;
  font-family: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  box-sizing: border-box;
}
.hl-eb * { box-sizing: border-box; margin: 0; padding: 0; }
.hl-eb button {
  font-family: inherit;
  border: 0;
  outline: none;
  -webkit-tap-highlight-color: transparent;
}
.hl-eb-card {
  width: 100%;
  max-width: 400px;
  border-radius: 28px;
  padding: 28px;
  text-align: center;
  background: linear-gradient(145deg, #f3f8f6, #e5eeeb);
  box-shadow: 16px 20px 40px rgba(13, 74, 62, 0.20), -10px -10px 24px rgba(255, 255, 255, 0.92);
}
.hl-eb-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto;
  border-radius: 16px;
  display: grid;
  place-items: center;
  background: #e7efec;
  color: #0D4A3E;
  box-shadow: inset 5px 5px 10px rgba(13, 74, 62, 0.16), inset -5px -5px 10px rgba(255, 255, 255, 0.95);
}
@keyframes hl-eb-spin { to { transform: rotate(360deg); } }
.hl-eb-spin { animation: hl-eb-spin 0.9s linear infinite; }
.hl-eb-title {
  margin-top: 20px;
  font-size: 22px;
  font-weight: 400;
  line-height: 1.25;
  color: #0f172a;
}
.hl-eb-desc {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: #64748b;
}
.hl-eb-actions {
  margin-top: 24px;
}
.hl-eb-btn {
  width: 100%;
  border-radius: 9999px;
  padding: 13px 20px;
  font-size: 14px;
  font-weight: 600;
  color: #334155;
  background: linear-gradient(145deg, #f6fbf9, #e4edea);
  box-shadow: 6px 8px 16px rgba(13, 74, 62, 0.16), -5px -5px 12px rgba(255, 255, 255, 0.96);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
}
.hl-eb-btn:active { transform: scale(0.98); }
.hl-eb-btn:disabled { opacity: 0.75; cursor: default; }
.hl-eb-toggle {
  margin: 16px auto 0;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 9999px;
  cursor: pointer;
}
.hl-eb-details {
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  background: #e7efec;
  box-shadow: inset 4px 4px 8px rgba(13, 74, 62, 0.14), inset -4px -4px 8px rgba(255, 255, 255, 0.94);
  font-size: 12px;
  line-height: 1.5;
  color: #0D3B32;
  text-align: left;
  word-break: break-word;
}
`;

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    busy: false,
    showDetails: false,
    errorMessage: "",
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      errorMessage:
        error?.message || "An unexpected error interrupted this page.",
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[hlynk ErrorBoundary caught error]:", error, errorInfo);
  }

  private handleReload = () => {
    if (this.state.busy) return;
    this.setState({ busy: true });
    window.setTimeout(() => {
      try {
        sessionStorage.clear();
      } catch (_) {}
      window.location.reload();
    }, 350);
  };

  private toggleDetails = () => {
    this.setState((prev) => ({ showDetails: !prev.showDetails }));
  };

  public render() {
    if (!this.state.hasError) return this.props.children;

    const { busy, showDetails, errorMessage } = this.state;

    return (
      <div className="hl-eb" role="alert">
        <style>{CSS}</style>

        <div className="hl-eb-card">
          <div className="hl-eb-icon">
            <RefreshCw size={24} className={busy ? 'hl-eb-spin' : ''} />
          </div>

          <h1 className="hl-eb-title">Something went wrong</h1>
          <p className="hl-eb-desc">Tap below to refresh and continue.</p>

          <div className="hl-eb-actions">
            <button
              type="button"
              className="hl-eb-btn"
              onClick={this.handleReload}
              disabled={busy}
            >
              {/* <RefreshCw size={15} className={busy ? 'hl-eb-spin' : ''} /> */}
              {busy ? 'Refreshing...' : 'Refresh page'}
            </button>
          </div>

          <button
            type="button"
            className="hl-eb-toggle"
            onClick={this.toggleDetails}
            aria-expanded={showDetails}
          >
            <span>Error details</span>
            {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showDetails && (
            <div className="hl-eb-details">{errorMessage}</div>
          )}
        </div>
      </div>
    );
  }
}
