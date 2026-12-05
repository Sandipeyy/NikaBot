import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, RefreshCw } from "lucide-react";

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
  if (!value) return "No recent check";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No recent check";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function stateLabel(state: ServiceState): string {
  if (state === "operational") return "Operational";
  if (state === "degraded") return "Degraded";
  if (state === "outage") return "Major outage";
  return "Unknown";
}

export default function StatusPage() {
  const [services, setServices] = useState<Service[]>([
    { id: "bot", name: "NikaBot", state: "unknown", checkedAt: null },
    { id: "api", name: "Website API", state: "unknown", checkedAt: null },
  ]);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!apiUrl) {
      setLoading(false);
      setError("Status monitoring is not connected yet.");
      return;
    }

    const controller = new AbortController();

    const loadStatus = async () => {
      try {
        const response = await fetch(apiUrl + "/status", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Status service returned an error.");
        const data = (await response.json()) as StatusResponse;
        if (!Array.isArray(data.services)) throw new Error("Invalid status response.");
        setServices(data.services);
        setLastChecked(data.checkedAt ?? null);
        setError("");
      } catch (cause) {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError("We couldn't load the latest service status.");
      } finally {
        setLoading(false);
      }
    };

    void loadStatus();
    const interval = window.setInterval(loadStatus, 60000);
    return () => {
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  const overall = services.some((service) => service.state === "outage")
    ? "Service disruption"
    : services.some((service) => service.state === "degraded")
      ? "Some services are affected"
      : services.every((service) => service.state === "operational")
        ? "All systems operational"
        : "Status is being checked";

  return (
    <div className="status-page">
      <header className="status-header">
        <a className="brand" href="/" aria-label="NikaBot home">
          <span className="brand-mark">N</span>
          <span>Nika<span className="brand-light">Bot</span></span>
        </a>
        <a className="commands-back" href="/">
          <ArrowLeft size={15} /> Back to home
        </a>
      </header>

      <main className="status-main">
        <div className="status-intro">
          <span className="section-kicker">NIKABOT STATUS</span>
          <h1>Service <span>status.</span></h1>
          <p>Live information about NikaBot and the website.</p>
        </div>

        <section className="status-overview" aria-live="polite">
          <div className="status-overview-mark">
            <span className={services.every((service) => service.state === "operational") ? "status-dot good" : "status-dot"} />
          </div>
          <div>
            <h2>{loading ? "Checking services…" : overall}</h2>
            <p>{error || (lastChecked ? "Last checked " + formatTime(lastChecked) : "Waiting for the first status check.")}</p>
          </div>
        </section>

        <section className="status-services" aria-label="Service components">
          {services.map((service) => (
            <article className="status-service" key={service.id}>
              <div>
                <h2>{service.name}</h2>
                <p>Last updated: {formatTime(service.checkedAt)}</p>
              </div>
              <span className={"service-state state-" + service.state}>
                <i /> {stateLabel(service.state)}
              </span>
            </article>
          ))}
        </section>

        <div className="status-footer-note">
          <span>Updates automatically every minute.</span>
          <a href="https://discord.com" target="_blank" rel="noreferrer">
            Support <ArrowUpRight size={13} />
          </a>
        </div>
      </main>

      <footer className="status-page-footer">
        <a href="/">NikaBot</a>
        <span>Service information</span>
      </footer>
    </div>
  );
}
