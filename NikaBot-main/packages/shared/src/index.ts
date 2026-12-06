/** Public contracts shared between the website and its API. */
export type ServiceState = "operational" | "degraded" | "outage" | "unknown";

export interface PublicServiceStatus {
  id: string;
  name: string;
  state: ServiceState;
  checkedAt: string | null;
}
