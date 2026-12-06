import { AlertTriangle, Bot, Check, Clock, HelpCircle, RefreshCw, Server, XCircle } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { formatDateTime, lastCheckedText, stateLabel, stateTone, summarize, useStatus } from "../hooks/useStatus";

const REFRESH_MS = 60_000;

const toneIcon = {
  success: Check,
  warning: AlertTriangle,
  error: XCircle,
  neutral: HelpCircle,
} as const;

export default function StatusPage() {
  const { services, respondedAt, loading, refreshing, error, refresh } = useStatus(REFRESH_MS);
  const summary = summarize(services);
  const tone = error && services.length === 0 ? "neutral" : summary.tone;
  const BannerIcon = toneIcon[tone];
  const operational = services.filter((service) => service.state === "operational").length;

  const title = loading ? "Checking services…" : error && services.length === 0 ? "Status unavailable" : summary.title;
  const description = error || summary.description;

  return (
    <SiteLayout title="Status">
      <section className="page-head">
        <div className="page-head__copy">
          <span className="eyebrow">Service monitoring</span>
          <h1>System status</h1>
          <p>Live service checks for NikaBot and the website API, based on the latest available API response and authenticated bot heartbeat.</p>
        </div>
        <button className="btn btn--secondary" type="button" onClick={() => void refresh()} disabled={loading || refreshing}>
          <RefreshCw size={16} className={refreshing ? "spin" : undefined} aria-hidden="true" /> Refresh status
        </button>
      </section>

      <section className={"status-banner status-banner--" + tone} aria-live="polite">
        <div className="status-banner__main">
          <span className="status-banner__icon"><BannerIcon size={22} aria-hidden="true" /></span>
          <div>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
        </div>
        {services.length > 0 && (
          <div className="status-banner__meta tabular">
            <span>{operational} / {services.length} operational</span>
            {respondedAt && <span>Updated {new Date(respondedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span>}
          </div>
        )}
      </section>

      <div className="status-grid">
        <section className="card status-services" aria-labelledby="services-title">
          <div className="status-services__head">
            <h2 id="services-title">Service overview</h2>
            <span className="tag">Live</span>
          </div>

          {services.length > 0 ? (
            <ul>
              {services.map((service) => (
                <li key={service.id}>
                  <span className="icon-tile">{service.id === "bot" ? <Bot size={18} /> : <Server size={18} />}</span>
                  <div>
                    <h3>{service.name}</h3>
                    <p>{lastCheckedText(service)}</p>
                  </div>
                  <span className={"badge badge--" + stateTone(service.state)}>{stateLabel(service.state)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="status-services__empty">{loading ? "Loading the latest service information…" : "No service information is available right now."}</p>
          )}
        </section>

        <aside className="card status-details">
          <h2>Monitoring details</h2>
          <p>This page refreshes automatically every 60 seconds while it is open.</p>
          <dl>
            <div><dt>Page refresh</dt><dd className="tabular">60s</dd></div>
            <div><dt>NikaBot signal</dt><dd>Authenticated heartbeat</dd></div>
            <div><dt>Last response</dt><dd className="tabular">{formatDateTime(respondedAt)}</dd></div>
          </dl>
          <p className="status-details__note">
            If the bot hasn't sent a heartbeat recently, it's shown as having no recent data rather than as an outage.
          </p>
        </aside>
      </div>

      <section className="card status-history">
        <div>
          <span className="eyebrow">Uptime history</span>
          <h2>Historical reporting is coming next.</h2>
          <p>
            This page currently displays the latest service state only. It does not yet store a historical check series, calculate uptime percentages, or maintain an incident timeline. Those features will be added only when historical monitoring data is available.
          </p>
        </div>
        <span className="icon-tile"><Clock size={20} aria-hidden="true" /></span>
      </section>
    </SiteLayout>
  );
}
