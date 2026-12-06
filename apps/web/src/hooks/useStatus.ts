import { useCallback, useEffect, useRef, useState } from "react";
import { apiUrl } from "../lib/api";

export type ServiceState = "operational" | "degraded" | "outage" | "unknown";

export type Service = {
  id: string;
  name: string;
  state: ServiceState;
  checkedAt: string | null;
};

type StatusResponse = { checkedAt: string; services: Service[] };

export function useStatus(refreshMs?: number) {
  const [services, setServices] = useState<Service[]>([]);
  const [respondedAt, setRespondedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const active = useRef(true);

  const load = useCallback(async (manual = false) => {
    if (!apiUrl) {
      setLoading(false);
      setError("Status monitoring is not connected yet.");
      return;
    }
    if (manual) setRefreshing(true);
    try {
      const response = await fetch(apiUrl + "/status", { cache: "no-store" });
      if (!response.ok) throw new Error("Status request failed.");
      const data = (await response.json()) as StatusResponse;
      if (!Array.isArray(data.services)) throw new Error("Invalid status response.");
      if (!active.current) return;
      setServices(data.services);
      setRespondedAt(data.checkedAt ?? new Date().toISOString());
      setError("");
    } catch {
      if (active.current) setError("We couldn't load the latest service status. Please try again shortly.");
    } finally {
      if (active.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    active.current = true;
    void load();
    const timer = refreshMs ? window.setInterval(() => void load(), refreshMs) : undefined;
    return () => {
      active.current = false;
      if (timer) window.clearInterval(timer);
    };
  }, [load, refreshMs]);

  return { services, respondedAt, loading, refreshing, error, refresh: () => load(true) };
}

export function stateLabel(state: ServiceState): string {
  switch (state) {
    case "operational": return "Operational";
    case "degraded": return "Degraded";
    case "outage": return "Major outage";
    default: return "No recent data";
  }
}

export function stateTone(state: ServiceState): "success" | "warning" | "error" | "neutral" {
  switch (state) {
    case "operational": return "success";
    case "degraded": return "warning";
    case "outage": return "error";
    default: return "neutral";
  }
}

export function formatDateTime(value: string | null): string {
  if (!value) return "Awaiting first check";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Awaiting first check";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export type Summary = {
  tone: "success" | "warning" | "error" | "neutral";
  title: string;
  description: string;
};

export function summarize(services: Service[]): Summary {
  if (services.some((service) => service.state === "outage")) {
    return { tone: "error", title: "A service is experiencing an outage", description: "We're aware of an issue affecting NikaBot services." };
  }
  if (services.some((service) => service.state === "degraded")) {
    return { tone: "warning", title: "Some services are degraded", description: "Parts of NikaBot may not be working as expected." };
  }
  if (services.length > 0 && services.every((service) => service.state === "operational")) {
    return { tone: "success", title: "All systems operational", description: "NikaBot and its website services are reporting normally." };
  }
  if (services.some((service) => service.state === "operational")) {
    return { tone: "neutral", title: "Some services have no recent data", description: "A service hasn't reported recently, so its current state is unknown." };
  }
  return { tone: "neutral", title: "Waiting for service data", description: "No service has reported its state yet." };
}

export function lastCheckedText(service: Service): string {
  if (service.checkedAt) return "Last checked " + formatDateTime(service.checkedAt);
  return service.id === "bot" ? "No recent heartbeat received" : "Awaiting first check";
}
