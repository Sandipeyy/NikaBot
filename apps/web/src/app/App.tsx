import {
  ArrowUpRight,
  AudioLines,
  Command,
  Gauge,
  Leaf,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import CommandsPage from "./CommandsPage";
import StatusPage from "./StatusPage";
import DashboardPage from "./DashboardPage";
import { ChangelogPage, PrivacyPage, SupportPage, TermsPage } from "./InfoPages";

const path = window.location.pathname.replace(/\/+$/, "") || "/";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "Commands", href: "/commands" },
  { label: "Status", href: "/status" },
  { label: "Changelog", href: "/changelog" },
  { label: "Dashboard", href: "/dashboard" },
];

const features = [
  {
    icon: AudioLines,
    title: "Music, together",
    description:
      "Bring your community together with a smooth, easy-to-use listening experience.",
  },
  {
    icon: ShieldCheck,
    title: "Server protection",
    description:
      "Practical moderation and safety tools to help keep conversations healthy.",
  },
  {
    icon: Gauge,
    title: "Community tools",
    description:
      "Give your members more ways to participate, discover and have fun.",
  },
];

function Brand() {
  return (
    <a className="brand" href="/" aria-label="NikaBot home">
      <span className="brand-mark">
        <Leaf size={21} strokeWidth={1.9} />
      </span>
      <span>
        Nika<span className="brand-light">Bot</span>
      </span>
    </a>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof AudioLines;
  title: string;
  description: string;
}) {
  return (
    <article className="feature-card">
      <span className="feature-icon">
        <Icon size={20} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="card-arrow" aria-hidden="true">
        <ArrowUpRight size={17} />
      </span>
    </article>
  );
}

function ProductPreview() {
  return (
    <div className="hero-visual" aria-label="NikaBot product preview">
      <div className="orb orb-one" aria-hidden="true" />
      <div className="orb orb-two" aria-hidden="true" />

      <div className="preview-window">
        <div className="preview-head">
          <span className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>nikabot / overview</span>
          <span className="preview-live">PREVIEW</span>
        </div>

        <div className="preview-body">
          <div className="preview-greeting">
            <div className="preview-avatar">
              <Leaf size={25} strokeWidth={1.8} />
            </div>
            <div>
              <small>YOUR COMMUNITY ASSISTANT</small>
              <strong>NikaBot</strong>
            </div>
          </div>

          <div className="preview-status">
            <span className="status-indicator" />
            Product interface preview
            <span className="status-label">CONCEPT</span>
          </div>

          <div className="preview-cards">
            <div>
              <AudioLines />
              <small>LISTEN</small>
              <b>Music</b>
            </div>
            <div>
              <ShieldCheck />
              <small>PROTECT</small>
              <b>Safety</b>
            </div>
            <div>
              <Gauge />
              <small>GROW</small>
              <b>Community</b>
            </div>
          </div>

          <div className="preview-bottom">
            <span>Built around your community</span>
            <span aria-hidden="true">↗</span>
          </div>
        </div>
      </div>

      <div className="float-note">
        <span className="float-icon">
          <Sparkles size={16} />
        </span>
        <span>
          <b>One bot.</b>
          <small>More ways to connect.</small>
        </span>
      </div>
    </div>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <Brand />

      <button
        className="menu-toggle"
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        aria-controls="site-navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav
        className={menuOpen ? "nav nav-open" : "nav"}
        id="site-navigation"
        aria-label="Main navigation"
      >
        {navigation.map((item) => (
          <a
            key={item.label}
            href={item.href}
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <a className="nav-cta" href="/dashboard">
        Open dashboard <ArrowUpRight size={15} />
      </a>
    </header>
  );
}

export default function App() {
  if (path === "/commands") return <CommandsPage />;
  if (path === "/status") return <StatusPage />;
  if (path === "/dashboard") return <DashboardPage />;
  if (path === "/changelog") return <ChangelogPage />;
  if (path === "/support") return <SupportPage />;
  if (path === "/privacy") return <PrivacyPage />;
  if (path === "/terms") return <TermsPage />;

  return (
    <div className="site-shell" id="home">
      <Header />

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              A LITTLE MORE HARMONY
            </div>

            <h1>
              A calmer way
              <br />
              <span>to run your server.</span>
            </h1>

            <p className="hero-description">
              Music, moderation and community tools, thoughtfully brought
              together for the people who make your server feel like home.
            </p>

            <div className="hero-actions">
              <button className="button button-primary" type="button" disabled>
                Invite link coming soon
              </button>
              <a className="button button-secondary" href="/commands">
                <Command size={16} />
                Explore commands
              </a>
            </div>

            <div className="hero-footnote">
              <Sparkles size={14} />
              Thoughtful tools for the everyday life of your community.
            </div>
          </div>

          <ProductPreview />
        </section>

        <section className="feature-section" id="features">
          <div className="section-heading">
            <span className="section-kicker">THOUGHTFULLY MADE</span>
            <h2>
              A little less busywork.
              <br />
              <span>A little more community.</span>
            </h2>
            <p>
              The essentials, brought together in a clear and considered experience.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </section>

        <section className="command-strip" id="commands">
          <div>
            <span className="section-kicker">GET TO KNOW NIKA</span>
            <h2>
              Simple to use.
              <br />
              <span>Ready when you are.</span>
            </h2>
            <p>
              Search the command list, browse by category and see the
              slash or text syntax before you use a command.
            </p>
          </div>
          <a className="button button-secondary" href="/commands">
            Browse commands <ArrowUpRight size={16} />
          </a>
        </section>

        <section className="dashboard-callout" id="dashboard">
          <div className="dashboard-art" aria-hidden="true">
            <div className="dash-card">
              <div className="dash-top">
                <span />
                SERVER SETTINGS
                <span className="dash-tag">PREVIEW</span>
              </div>
              <div className="dash-line wide" />
              <div className="dash-line" />
              <div className="dash-toggle-row">
                <span>Welcome messages</span>
                <i />
              </div>
              <div className="dash-toggle-row">
                <span>Community safety</span>
                <i />
              </div>
            </div>
          </div>

          <div className="dashboard-copy">
            <span className="section-kicker">YOUR SERVER, YOUR SETTINGS</span>
            <h2>
              A dashboard that
              <br />
              <span>puts you in control.</span>
            </h2>
            <p>
              Manage your NikaBot experience from one place. Sign in with
              Discord and configure the features your server uses.
            </p>
            <a className="button button-secondary" href="/dashboard">
              Open dashboard <ArrowUpRight size={16} />
            </a>
            <small>
              Sign in with Discord to manage the settings currently supported by NikaBot.
            </small>
          </div>
        </section>

        <section className="status-preview" id="status">
          <div>
            <span className="section-kicker">SERVICE STATUS</span>
            <h2>Clear updates, <span>when they matter.</span></h2>
            <p>
              Check the current state of NikaBot and the website.
            </p>
          </div>
          <a className="button button-secondary" href="/status">
            View status <ArrowUpRight size={15} />
          </a>
        </section>

        <section className="bottom-cta" id="invite">
          <div className="cta-mark">
            <Leaf size={25} strokeWidth={1.8} />
          </div>
          <span className="section-kicker">A BETTER RHYTHM FOR YOUR SERVER</span>
          <h2>
            Make room for <span>more good moments.</span>
          </h2>
          <p>Bring NikaBot into your community.</p>
          <button className="button button-primary" type="button" disabled>
            Invite link coming soon
          </button>
        </section>
      </main>

      <footer className="footer">
        <Brand />
        <span>Made for communities, with care.</span>
        <div>
          <a href="/#features">Features</a>
          <a href="/commands">Commands</a>
          <a href="/status">Status</a>
          <a href="/changelog">Changelog</a>
          <a href="/support">Support</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>
        <small>© {new Date().getFullYear()} NikaBot</small>
      </footer>
    </div>
  );
}
