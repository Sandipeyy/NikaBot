import { ArrowUpRight, Code2 } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import "../styles/blog-credits.css";

const infrastructure = [
  {
    title: "Cloudflare Workers, D1 & KV",
    label: "Edge API",
    description: "Powers Discord OAuth2 sign-in, encrypted dashboard sessions, and live bot heartbeat storage.",
  },
  {
    title: "Discord API & OAuth2",
    label: "Platform",
    description: "Provides slash command registration, voice playback events, and server permission verification.",
  },
  {
    title: "React 18, TypeScript & Vite",
    label: "Frontend",
    description: "Drives the public website, interactive command directory, and server configuration workspace.",
  },
  {
    title: "Render Web Service",
    label: "Hosting",
    description: "Serves the production web bundle at nika.is-a.bot.",
  },
];

const notes = [
  {
    label: "Typography",
    title: "Outfit, Hanken Grotesk & JetBrains Mono",
    description: "Served via Google Fonts for headings, body copy, and command syntax.",
  },
  {
    label: "Iconography",
    title: "Lucide",
    description: "Crisp geometric icons across navigation, command badges, and dashboard controls.",
  },
  {
    label: "License",
    title: "MIT License",
    description: "Open-source website and worker codebase available for community review and contributions.",
  },
];

const repositoryUrl = "https://github.com/Sandipeyy/NikaBot";

export default function CreditsPage() {
  return (
    <SiteLayout title="Credits">
      <section className="page-head page-head--ruled">
        <div className="page-head__copy">
          <span className="eyebrow">Acknowledgments</span>
          <h1>People &amp; tools behind NikaBot.</h1>
          <p>
            NikaBot is built with open-source software, edge infrastructure, and the feedback of the Discord
            communities that run it.
          </p>
        </div>
        <a className="btn btn--secondary" href={repositoryUrl} target="_blank" rel="noreferrer">
          <Code2 size={18} aria-hidden="true" /> View on GitHub
        </a>
      </section>

      <section className="credits-section" aria-labelledby="creator-title">
        <h2 id="creator-title">Creator &amp; maintainer</h2>
        <article className="card person">
          <div className="person__main">
            <span className="person__avatar" aria-hidden="true">S</span>
            <div>
              <div className="person__title">
                <h3>Sandipeyy</h3>
                <span className="tag tag--category">Project author</span>
              </div>
              <p>Bot architecture, Discord command catalogue, Cloudflare Worker API, and companion web dashboard.</p>
            </div>
          </div>
          <a className="text-link" href="https://github.com/Sandipeyy" target="_blank" rel="noreferrer">
            @Sandipeyy <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </article>
      </section>

      <section className="credits-section" aria-labelledby="infrastructure-title">
        <h2 id="infrastructure-title">Platform &amp; infrastructure</h2>
        <div className="credit-grid">
          {infrastructure.map((item) => (
            <article className="card credit-card" key={item.title}>
              <header>
                <h3>{item.title}</h3>
                <span>{item.label}</span>
              </header>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card credit-notes" aria-label="Typography, icons and license">
        {notes.map((note) => (
          <div key={note.label}>
            <span className="eyebrow">{note.label}</span>
            <h3>{note.title}</h3>
            <p>{note.description}</p>
          </div>
        ))}
      </section>
    </SiteLayout>
  );
}
