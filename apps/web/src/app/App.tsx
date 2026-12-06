import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Bot,
  Command,
  Headphones,
  MessageCircle,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useState } from "react";
import CommandsPage from "./CommandsPage";
import StatusPage from "./StatusPage";
import DashboardPage from "./DashboardPage";

const path = window.location.pathname.replace(/\/+$/, "") || "/";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "Commands", href: "/commands" },
  { label: "Status", href: "/status" },
];

const features = [
  {
    icon: AudioLines,
    title: "Music for the moment",
    description:
      "Bring people together with shared listening and a player that stays out of the way.",
    detail: "LISTEN",
  },
  {
    icon: ShieldCheck,
    title: "A safer community",
    description:
      "Give moderators practical tools to look after the spaces they help build.",
    detail: "MODERATE",
  },
  {
    icon: Users,
    title: "Room to grow",
    description:
      "Make everyday server management and member experiences a little easier.",
    detail: "CONNECT",
  },
];

function Brand() {
  return (
    <a className="brand" href="/" aria-label="NikaBot home">
      <span className="brand-mark">
        <Bot size={20} strokeWidth={1.9} />
      </span>
      <span>
        Nika<span className="brand-light">Bot</span>
      </span>
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="topbar">
      <Brand />
      <nav
        className={menuOpen ? "nav nav-open" : "nav"}
        id="site-navigation"
        aria-label="Main navigation"
      >
        {navigation.map((item) => (
          <a key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>
            {item.label}
          </a>
        ))}
      </nav>
      <a className="nav-cta" href="/dashboard">
        Dashboard <ArrowUpRight size={15} />
      </a>
      <button
        className="menu-toggle"
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        aria-controls="site-navigation"
      >
        <span />
        <span />
      </button>
    </header>
  );
}

function CommunityPreview() {
  return (
    <div className="home-preview" aria-label="Illustrative NikaBot interface preview">
      <div className="home-preview-top">
        <div className="preview-window-controls" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span>SERVER OVERVIEW</span>
        <span className="preview-label">NIKABOT</span>
      </div>

      <div className="home-preview-content">
        <div className="preview-server">
          <div className="preview-server-icon">
            <Bot size={24} />
          </div>
          <div>
            <span className="preview-overline">COMMUNITY TOOLS</span>
            <strong>Your server</strong>
          </div>
          <span className="preview-online"><i /> READY</span>
        </div>

        <div className="preview-divider" />

        <div className="preview-section-label">QUICK ACCESS</div>
        <div className="preview-tool-list">
          <div className="preview-tool">
            <span className="preview-tool-icon"><AudioLines size={17} /></span>
            <span><b>Music</b><small>Listen together</small></span>
            <ArrowUpRight size={15} />
          </div>
          <div className="preview-tool">
            <span className="preview-tool-icon"><ShieldCheck size={17} /></span>
            <span><b>Moderation</b><small>Keep things in order</small></span>
            <ArrowUpRight size={15} />
          </div>
          <div className="preview-tool">
            <span className="preview-tool-icon"><MessageCircle size={17} /></span>
            <span><b>Community</b><small>Make every visit count</small></span>
            <ArrowUpRight size={15} />
          </div>
        </div>

        <div className="preview-bottom-line">
          <span>Designed for everyday server life</span>
          <span>01 / 03</span>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
  detail,
}: {
  icon: typeof AudioLines;
  title: string;
  description: string;
  detail: string;
}) {
  return (
    <article className="feature-card">
      <div className="home-feature-top">
        <span className="feature-icon"><Icon size={19} strokeWidth={1.8} /></span>
        <span className="home-feature-detail">{detail}</span>
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="home-feature-rule" />
    </article>
  );
}

function Footer() {
  return (
    <footer className="footer home-footer">
      <div className="home-footer-brand">
        <Brand />
        <p>Tools for the communities that bring us together.</p>
      </div>
      <div className="home-footer-links">
        <div>
          <span>EXPLORE</span>
          <a href="/#features">Features</a>
          <a href="/commands">Commands</a>
          <a href="/status">Service status</a>
        </div>
        <div>
          <span>MANAGE</span>
          <a href="/dashboard">Dashboard</a>
          <a href="https://discord.com" target="_blank" rel="noreferrer">Discord</a>
        </div>
      </div>
      <div className="home-footer-bottom">
        <span>© {new Date().getFullYear()} NikaBot</span>
        <span>Made for communities, with care.</span>
      </div>
    </footer>
  );
}

function HomePage() {
  return (
    <div className="site-shell home-shell" id="home">
      <Header />
      <main>
        <section className="hero home-hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> DISCORD, WITH A LITTLE MORE CARE</div>
            <h1>
              More for your
              <br />
              <span>community.</span>
            </h1>
            <p className="hero-description">
              Music, moderation and useful server tools, brought together in one
              place. NikaBot helps make the everyday feel a little easier.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="/commands">
                Explore commands <ArrowRight size={16} />
              </a>
              <a className="button button-secondary" href="/dashboard">
                Open dashboard <ArrowUpRight size={15} />
              </a>
            </div>
            <div className="hero-footnote">
              <span className="home-footnote-mark"><ShieldCheck size={14} /></span>
              Built for real communities and the people behind them.
            </div>
          </div>
          <CommunityPreview />
        </section>

        <section className="home-intro-row">
          <span>01 — WHAT NIKABOT DOES</span>
          <p>
            The useful things your server needs, without making the experience
            feel complicated.
          </p>
        </section>

        <section className="feature-section home-features" id="features">
          <div className="section-heading home-section-heading">
            <span className="section-kicker">MADE TO WORK TOGETHER</span>
            <h2>One place for the <span>everyday.</span></h2>
            <p>Thoughtful tools for listening, looking after your server and bringing members together.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
          </div>
        </section>

        <section className="home-command-section">
          <div className="home-section-index">02 <span>— COMMANDS</span></div>
          <div className="home-command-copy">
            <span className="section-kicker">STRAIGHTFORWARD BY DESIGN</span>
            <h2>Find what you need.<br /><span>Get on with your day.</span></h2>
            <p>
              Browse the command reference, search by name or category, and
              check the usage before running a command in your server.
            </p>
            <a className="button button-secondary" href="/commands">
              Browse commands <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="home-command-note">
            <div className="home-command-note-head"><Command size={16} /> COMMAND REFERENCE</div>
            <div className="home-command-line"><code>/help</code><span>See available commands</span></div>
            <div className="home-command-line"><code>nika help</code><span>Use the text command</span></div>
            <small>Examples shown for illustration. Available commands are listed in the command directory.</small>
          </div>
        </section>

        <section className="home-dashboard-section">
          <div className="home-dashboard-art">
            <div className="home-dashboard-window">
              <div className="home-dashboard-window-head">
                <span>SERVER SETTINGS</span><span>PREVIEW</span>
              </div>
              <div className="home-dashboard-profile">
                <span><Bot size={22} /></span>
                <div><b>My community</b><small>Server overview</small></div>
              </div>
              <div className="home-dashboard-setting"><span>Welcome messages</span><i /></div>
              <div className="home-dashboard-setting"><span>Goodbye messages</span><i /></div>
              <div className="home-dashboard-setting"><span>Automatic role</span><i /></div>
            </div>
          </div>
          <div className="home-dashboard-copy">
            <span className="section-kicker">03 — YOUR SERVER, YOUR SETTINGS</span>
            <h2>Keep the details<br /><span>in your hands.</span></h2>
            <p>
              Sign in with Discord to view your manageable servers and update
              the NikaBot settings currently available to your community.
            </p>
            <a className="button button-primary" href="/dashboard">
              Go to dashboard <ArrowUpRight size={15} />
            </a>
            <small>Discord sign-in required. Server access depends on your permissions.</small>
          </div>
        </section>

        <section className="home-status-section">
          <div>
            <span className="section-kicker">04 — SERVICE STATUS</span>
            <h2>Good to know<br /><span>when it matters.</span></h2>
            <p>Check the latest reported state of NikaBot and its website services.</p>
          </div>
          <a className="home-status-link" href="/status">
            <span className="home-status-link-icon"><Headphones size={19} /></span>
            <span><b>Service status</b><small>View current availability and updates</small></span>
            <ArrowUpRight size={18} />
          </a>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  if (path === "/commands") return <CommandsPage />;
  if (path === "/status") return <StatusPage />;
  if (path === "/dashboard") return <DashboardPage />;
  return <HomePage />;
}