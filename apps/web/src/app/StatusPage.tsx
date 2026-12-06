import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleHelp,
  Clock3,
  RefreshCw,
  ShieldCheck,
  Leaf,
} from "lucide-react";

type ServiceState = "operational" | "degraded" | "outage" | "unknown";

type Service = {
  id: string;
  name: string;
  state: ServiceState;
  checkedAt: string | null;
};

type StatusResponse = {
  checkedAt: string;
  services: Service[];
};

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

function formatTime(value: string | null): string {
  if (!value) return "Awaiting first check";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Awaiting first check";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function stateLabel(state: ServiceState): string {
  switch (state) {
    case "operational": return "Operational";
    case "degraded": return "Degraded";
    case "outage": return "Major outage";
    default: return "Awaiting data";
  }
}

function overallState(services: Service[]): {
  title: string;
  description: string;
  tone: string;
} {
  if (services.some((service) => service.state === "outage")) {
    return {
      title: "A service is experiencing an outage",
      description: "We're aware of an issue affecting NikaBot services.",
      tone: "outage",
    };
  }
  if (services.some((service) => service.state === "degraded")) {
    return {
      title: "Some services are degraded",
      description: "Parts of NikaBot may not be working as expected.",
      tone: "degraded",
    };
  }
  if (services.length && services.every((service) => service.state === "operational")) {
    return {
      title: "All systems operational",
      description: "NikaBot and its website services are reporting normally.",
      tone: "operational",
    };
  }
  return {
    title: "Checking system status",
    description: "We're waiting for the latest service information.",
    tone: "unknown",
  };
}

function Brand() {
  return (
    <a className="brand" href="/" aria-label="NikaBot home">
      <span className="brand-mark"><Leaf size={20} strokeWidth={1.9} /></span>
      <span>Nika<span className="brand-light">Bot</span></span>
    </a>
  );
}

export default function StatusPage() {
  const [services, setServices] = useState<Service[]>([
    { id: "bot", name: "NikaBot", state: "unknown", checkedAt: null },
    { id: "api", name: "Website API", state: "unknown", checkedAt: null },
  ]);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("Not checked yet");

  useEffect(() => {
    if (!apiUrl) {
      setLoading(false);
      setError("Status monitoring is not connected yet.");
      return;
    }

    let active = true;
    let interval: number;

    const loadStatus = async (manual = false) => {
      if (manual) setRefreshing(true);
      try {
        const response = await fetch(apiUrl + "/status", {
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Status request failed.");
        const data = (await response.json()) as StatusResponse;
        if (!Array.isArray(data.services)) throw new Error("Invalid status response.");
        if (!active) return;
        setServices(data.services);
        setLastChecked(data.checkedAt ?? null);
        setLastUpdated(new Date().toLocaleTimeString(undefined, {
          hour: "numeric",
          minute: "2-digit",
        }));
        setError("");
      } catch {
        if (!active) return;
        setError("We couldn't load the latest service status. Please try again shortly.");
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    void loadStatus();
    interval = window.setInterval(() => void loadStatus(), 60000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const overall = overallState(services);
  const operationalCount = services.filter((service) => service.state === "operational").length;

  return (
    <div className="status-page status-page-modern">
      <header className="status-header status-header-modern">
        <Brand />
        <nav className="status-nav" aria-label="Status navigation">
          <a href="/">Home</a>
          <a href="/commands">Commands</a>
          <a href="/dashboard">Dashboard <ArrowUpRight size={13} /></a>
        </nav>
        <a className="status-back-link" href="/">
          <ArrowLeft size={14} /> Back to NikaBot
        </a>
      </header>

      <main className="status-main status-main-modern">
        <div className="status-breadcrumb">
          <span> NIKABOT </span><span>/</span><span> SYSTEM STATUS</span>
        </div>

        <section className="status-title-row">
          <div>
            <span className="section-kicker">SERVICE MONITORING</span>
            <h1>System <span>status</span></h1>
            <p>Live service information and operational updates for NikaBot.</p>
          </div>
          <button
            className="status-refresh"
            type="button"
            onClick={() => {
              if (apiUrl) {
                setRefreshing(true);
                void fetch(apiUrl + "/status", { cache: "no-store" })
                  .then((response) => {
                    if (!response.ok) throw new Error("Status request failed.");
                    return response.json() as Promise<StatusResponse>;
                  })
                  .then((data) => {
                    if (!Array.isArray(data.services)) throw new Error("Invalid status response.");
                    setServices(data.services);
                    setLastChecked(data.checkedAt ?? null);
                    setLastUpdated(new Date().toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }));
                    setError("");
                  })
                  .catch(() => setError("We couldn't load the latest service status. Please try again shortly."))
                  .finally(() => setRefreshing(false));
              }
            }}
            disabled={refreshing || loading}
          >
            <RefreshCw size={14} className={refreshing ? "status-spin" : ""} />
            Refresh
          </button>
        </section>

        <section className={"status-summary status-summary-" + overall.tone} aria-live="polite">
          <div className="status-summary-icon">
            {overall.tone === "operational" ? <Check size={22} /> : <CircleHelp size={22} />}
          </div>
          <div className="status-summary-copy">
            <span className="status-summary-label">CURRENT SYSTEM STATUS</span>
            <h2>{loading ? "Checking services…" : overall.title}</h2>
            <p>{error || overall.description}</p>
          </div>
          <div className="status-summary-meta">
            <span><i /> {operationalCount} / {services.length} operational</span>
            <small><Clock3 size={12} /> Updated {lastUpdated}</small>
          </div>
        </section>

        <section className="status-content-grid">
          <div className="status-components">
            <div className="status-section-heading">
              <div>
                <span className="section-kicker">COMPONENTS</span>
                <h2>Service overview</h2>
              </div>
              <span className="status-live-label"><i /> LIVE</span>
            </div>

            <div className="status-service-list">
              {services.map((service) => (
                <article className="status-service-modern" key={service.id}>
                  <div className="status-service-main">
                    <span className={"status-component-icon component-" + service.state}>
                      {service.id === "bot" ? <ShieldCheck size={18} /> : <RefreshCw size={18} />}
                    </span>
                    <div>
                      <h3>{service.name}</h3>
                      <p>Last checked {formatTime(service.checkedAt)}</p>
                    </div>
                  </div>
                  <span className={"status-pill pill-" + service.state}>
                    <i /> {stateLabel(service.state)}
                  </span>
                </article>
              ))}
            </div>
          </div>

          <aside className="status-side-panel">
            <span className="section-kicker">MONITORING</span>
            <h2>Stay in the loop.</h2>
            <p>Service checks refresh automatically. Check back here for the latest reported state.</p>
            <div className="status-side-divider" />
            <div className="status-side-detail">
              <Clock3 size={15} />
              <span><b>Check interval</b><small>Every 60 seconds</small></span>
            </div>
            <div className="status-side-detail">
              <RefreshCw size={15} />
              <span><b>Last response</b><small>{formatTime(lastChecked)}</small></span>
            </div>
            <div className="status-side-note">
              <span className="status-side-note-dot" />
              <span>Automatic status refresh is active while this page is open.</span>
            </div>
          </aside>
        </section>

        <section className="status-history-notice">
          <div>
            <span className="section-kicker">UPTIME HISTORY</span>
            <h2>Historical reporting is coming next.</h2>
            <p>
              NikaBot currently reports live service checks. Historical uptime
              percentages and incident timelines will appear once persistent
              monitoring records are enabled.
            </p>
          </div>
          <span className="history-notice-mark"><Clock3 size={20} /></span>
        </section>

        <div className="status-bottom-line">
          <span>Times are shown in your local timezone.</span>
          <a href="https://discord.com" target="_blank" rel="noreferrer">
            Need help? Visit Discord <ArrowUpRight size={13} />
          </a>
        </div>
      </main>

      <footer className="status-page-footer status-page-footer-modern">
        <Brand />
        <span>Service status for NikaBot</span>
        <span>© {new Date().getFullYear()} NikaBot</span>
      </footer>
    </div>
  );
}