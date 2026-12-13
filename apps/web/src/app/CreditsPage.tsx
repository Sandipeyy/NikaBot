import { Code2, Github, Globe, MessageCircle } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import "../styles/blog-credits.css";

const infrastructure = [
  { title: "NikaBot website", label: "Render", description: "The public React website is built with React 18, TypeScript and Vite, then served by the existing Render Web Service." },
  { title: "Discord bot", label: "Private Render service", description: "The bot runs separately from the public website and handles Discord events, commands and bot-side server behaviour." },
  { title: "Website API", label: "Cloudflare Workers", description: "Handles Discord OAuth, dashboard sessions, server permission checks, settings requests and the public status endpoint." },
  { title: "Dashboard database", label: "Cloudflare D1", description: "Stores temporary OAuth state and dashboard session records. Discord access tokens are encrypted before storage." },
  { title: "Live status storage", label: "Cloudflare KV", description: "Keeps the latest authenticated bot heartbeat and the server IDs reported by the bot. It is not a historical uptime database." },
  { title: "Authentication & server data", label: "Discord API", description: "Provides the OAuth sign-in flow, user identity, server list and permission information used by the dashboard API." },
];

const notes = [
  { label: "Frontend", title: "React 18, TypeScript & Vite", description: "The tools used to build and bundle the NikaBot website." },
  { label: "Typography", title: "Outfit, Hanken Grotesk & JetBrains Mono", description: "The typefaces used for headings, body copy and command-style text." },
  { label: "Iconography", title: "Lucide", description: "The icon set used throughout the website and dashboard." },
];

export default function CreditsPage() {
  return (
    <SiteLayout title="Credits">
      <section className="page-head page-head--ruled">
        <div className="page-head__copy">
          <span className="eyebrow">Acknowledgments</span>
          <h1>The people and tools behind NikaBot.</h1>
          <p>NikaBot is a project I build and maintain. This page is a small thank-you to the people, open-source tools and services that help me keep it running.</p>
        </div>
        <a className="btn btn--secondary" href="https://github.com/Sandipeyy/NikaBot" target="_blank" rel="noreferrer">
          <Code2 size={18} aria-hidden="true" /> View on GitHub
        </a>
      </section>

      <section className="credits-section" aria-labelledby="creator-title">
        <h2 id="creator-title">Creator &amp; maintainer</h2>
        <article className="card person">
          <div className="person__main">
            <img
              className="person__avatar"
              src="https://api.lanyard.rest/716445719807918160.png"
              alt="Sandipeyy's Discord profile"
              width={52}
              height={52}
              loading="lazy"
              decoding="async"
              onError={(event) => {
                event.currentTarget.onerror = null;
                event.currentTarget.src = "https://github.com/Sandipeyy.png";
              }}
            />
            <div className="person__details">
              <div className="person__title">
                <h3>Sandipeyy</h3>
                <span className="tag tag--category">Creator &amp; maintainer</span>
              </div>
              <p>I build and maintain NikaBot, from its Discord features to the website and services behind it.</p>
              <nav className="person__socials" aria-label="Sandipeyy links">
                <a href="https://discord.com/users/716445719807918160" target="_blank" rel="noreferrer"><MessageCircle size={15} aria-hidden="true" /> Discord</a>
                <a href="https://github.com/Sandipeyy" target="_blank" rel="noreferrer"><Github size={15} aria-hidden="true" /> GitHub</a>
                <a href="https://sandipgg.is-a.dev/" target="_blank" rel="noreferrer"><Globe size={15} aria-hidden="true" /> Website</a>
              </nav>
            </div>
          </div>
        </article>
      </section>

      <section className="credits-section" aria-labelledby="infrastructure-title">
        <h2 id="infrastructure-title">Platform &amp; infrastructure</h2>
        <div className="credit-grid">
          {infrastructure.map((item) => (
            <article className="card credit-card" key={item.title}>
              <header><h3>{item.title}</h3><span>{item.label}</span></header>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="card credit-notes" aria-label="Project tools and design">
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
