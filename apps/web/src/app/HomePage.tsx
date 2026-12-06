import { ArrowRight, AudioLines, Bot, MessagesSquare, Server, ShieldCheck, SlidersHorizontal, Terminal } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Link } from "../components/router";
import { commandCategories } from "./commands";
import { lastCheckedText, stateLabel, stateTone, summarize, useStatus } from "../hooks/useStatus";

const capabilities = [
  {
    icon: AudioLines,
    title: "Music, together",
    subtitle: "Voice & queue controls",
    tag: "/play",
    description: "Play music in voice channels, manage a shared queue, and control playback with NikaBot's music commands.",
  },
  {
    icon: ShieldCheck,
    title: "Server protection",
    subtitle: "Moderation & verification",
    tag: "/verify_setup",
    description: "Use moderation commands, automatic member roles, verification, and configurable protection tools to help manage your server.",
  },
  {
    icon: MessagesSquare,
    title: "Community tools",
    subtitle: "Starboard, reminders & ideas",
    tag: "/starboard",
    description: "Help members highlight great posts, keep track of reminders, and send ideas to the people running your community.",
  },
  {
    icon: SlidersHorizontal,
    title: "Web dashboard",
    subtitle: "Discord OAuth2 settings",
    tag: "OAuth2",
    description: "Sign in with Discord to manage supported server settings, including text prefixes, welcome and goodbye messages, autoroles, and verification roles.",
  },
];

function LiveStatusCard() {
  const { services, loading, error } = useStatus();
  const summary = summarize(services);
  const badge = loading
    ? { tone: "neutral", label: "Checking…" }
    : error && services.length === 0
      ? { tone: "neutral", label: "Unavailable" }
      : { tone: summary.tone, label: { success: "Operational", warning: "Degraded", error: "Outage", neutral: "No recent data" }[summary.tone] };

  return (
    <section className="card live-card" aria-label="Live service status">
      <div className="live-card__head">
        <div className="live-card__title">
          <img src="/logo.png" alt="" width={24} height={24} />
          <h2>Service status</h2>
        </div>
        <span className={"badge badge--" + badge.tone} role="status">{badge.label}</span>
      </div>

      {services.length > 0 ? (
        <ul className="live-card__list">
          {services.map((service) => (
            <li key={service.id}>
              <span className="icon-tile">{service.id === "bot" ? <Bot size={18} /> : <Server size={18} />}</span>
              <div>
                <p className="live-card__name">{service.name}</p>
                <p className="live-card__meta">{lastCheckedText(service)}</p>
              </div>
              <span className={"badge badge--" + stateTone(service.state)}>{stateLabel(service.state)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="live-card__empty">{loading ? "Loading the latest service information…" : error}</p>
      )}

      <Link className="text-link" href="/status">View full status <ArrowRight size={16} aria-hidden="true" /></Link>
    </section>
  );
}

export default function HomePage() {
  return (
    <SiteLayout>
      <section className="hero">
        <div className="hero__copy">
          <span className="badge badge--accent">Built for Discord communities</span>
          <h1>Your Discord, better together.</h1>
          <p>
            Bring music, moderation, server protection, and everyday community tools together with one Discord bot built to help
            your server stay welcoming, organized, and active.
          </p>
          <div className="hero__actions">
            <Link
              className="btn btn--primary"
              href="https://discord.com/oauth2/authorize?client_id=1441359634634899599"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Bot size={16} aria-hidden="true" /> Add to Discord
            </Link>
            <Link className="btn btn--secondary" href="/dashboard">Configure server <ArrowRight size={16} aria-hidden="true" /></Link>
            <Link className="btn btn--secondary" href="/commands"><Terminal size={16} aria-hidden="true" /> Explore commands</Link>
          </div>
        </div>
        <LiveStatusCard />
      </section>

      <section className="capabilities" aria-labelledby="capabilities-title">
        <div className="page-head">
          <div className="page-head__copy">
            <h2 id="capabilities-title">Everything your server runs on</h2>
            <p>Explore music playback, moderation, server protection, and tools that help members take part.</p>
          </div>
          <Link className="text-link" href="/commands">
            View all {commandCategories.length} categories <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="capabilities__grid">
          {capabilities.map(({ icon: Icon, ...item }) => (
            <article className="card" key={item.title}>
              <header>
                <span className="icon-tile"><Icon size={20} /></span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
                <code>{item.tag}</code>
              </header>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
