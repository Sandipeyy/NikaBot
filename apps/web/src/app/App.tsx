import { ArrowUpRight, AudioLines, Bot, Command, Gauge, Menu, ShieldCheck, Sparkles, X } from "lucide-react";
import { useState } from "react";

const links = [
  { label: "Home", href: "#home" },
  { label: "Features", href: "#features" },
  { label: "Commands", href: "#commands" },
  { label: "Status", href: "#status" }
];

const features = [
  { icon: AudioLines, title: "Music, together", text: "Bring your community together with a smooth, easy-to-use listening experience." },
  { icon: ShieldCheck, title: "Server protection", text: "Practical moderation and safety tools to help keep conversations healthy." },
  { icon: Gauge, title: "Community tools", text: "Give your members more ways to participate, discover and have fun." }
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="site-shell" id="home">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="NikaBot home">
          <span className="brand-mark"><Bot size={21} strokeWidth={2.1} /></span>
          <span>Nika<span className="brand-light">Bot</span></span>
        </a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
          {menuOpen ? <X /> : <Menu />}
        </button>
        <nav className={menuOpen ? "nav nav-open" : "nav"}>
          {links.map(link => <a key={link.label} href={link.href} onClick={() => setMenuOpen(false)}>{link.label}</a>)}
        </nav>
        <a className="nav-cta" href="#dashboard">Open dashboard <ArrowUpRight size={15} /></a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> MADE FOR YOUR COMMUNITY</div>
            <h1>Your Discord,<br /><span>better together.</span></h1>
            <p className="hero-description">One thoughtful bot for the moments, conversations and communities that make your server yours.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#invite">Add to Discord <ArrowUpRight size={17} /></a>
              <a className="button button-secondary" href="#commands"><Command size={16} /> Explore commands</a>
            </div>
            <div className="hero-footnote"><Sparkles size={14} /> Music, moderation and community tools in one place.</div>
          </div>

          <div className="hero-visual" aria-label="NikaBot product preview">
            <div className="orb orb-one" />
            <div className="orb orb-two" />
            <div className="preview-window">
              <div className="preview-head"><span className="window-dots"><i /><i /><i /></span><span>nikabot / overview</span><span className="preview-live"><i /> READY</span></div>
              <div className="preview-body">
                <div className="preview-greeting"><div className="preview-avatar"><Bot size={25} /></div><div><small>YOUR COMMUNITY ASSISTANT</small><strong>NikaBot</strong></div></div>
                <div className="preview-status"><span className="status-indicator" /> Designed for your server <span className="status-label">ONLINE</span></div>
                <div className="preview-cards">
                  <div><AudioLines /><small>LISTEN</small><b>Music</b></div>
                  <div><ShieldCheck /><small>PROTECT</small><b>Safety</b></div>
                  <div><Gauge /><small>GROW</small><b>Community</b></div>
                </div>
                <div className="preview-bottom"><span>Built around your community</span><span>↗</span></div>
              </div>
            </div>
            <div className="float-note"><span className="float-icon"><Sparkles size={16} /></span><span><b>One bot.</b><small>More ways to connect.</small></span></div>
          </div>
        </section>

        <section className="feature-section" id="features">
          <div className="section-heading"><span className="section-kicker">THE ESSENTIALS</span><h2>Everything your server needs.<br /><span>Nothing it doesn't.</span></h2><p>Useful tools, brought together in one calm and capable experience.</p></div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, text }) => <article className="feature-card" key={title}><span className="feature-icon"><Icon size={20} /></span><h3>{title}</h3><p>{text}</p><span className="card-arrow"><ArrowUpRight size={17} /></span></article>)}
          </div>
        </section>

        <section className="command-strip" id="commands">
          <div><span className="section-kicker">GET TO KNOW NIKA</span><h2>Simple to use.<br /><span>Ready when you are.</span></h2><p>Explore the command directory to see what NikaBot can do in your server.</p></div>
          <a className="button button-secondary" href="/commands">Browse commands <ArrowUpRight size={16} /></a>
        </section>

        <section className="dashboard-callout" id="dashboard">
          <div className="dashboard-art"><div className="dash-card"><div className="dash-top"><span /> SERVER SETTINGS <span className="dash-tag">PREVIEW</span></div><div className="dash-line wide" /><div className="dash-line" /><div className="dash-toggle-row"><span>Welcome messages</span><i /></div><div className="dash-toggle-row"><span>Community safety</span><i /></div></div></div>
          <div className="dashboard-copy"><span className="section-kicker">YOUR SERVER, YOUR SETTINGS</span><h2>A dashboard that<br /><span>puts you in control.</span></h2><p>Manage your NikaBot experience from one place. Sign in with Discord and configure the features your server uses.</p><a className="button button-primary" href="/dashboard">Open dashboard <ArrowUpRight size={16} /></a><small>Dashboard access and settings will roll out in stages.</small></div>
        </section>

        <section className="bottom-cta" id="invite"><div className="cta-mark"><Bot size={25} /></div><span className="section-kicker">LET'S MAKE YOUR SERVER BETTER</span><h2>Make room for <span>more good moments.</span></h2><p>Bring NikaBot into your community.</p><a className="button button-primary" href="https://discord.com/oauth2/authorize" target="_blank" rel="noreferrer">Add to Discord <ArrowUpRight size={16} /></a><small>Invite configuration will be connected before launch.</small></section>
      </main>

      <footer className="footer"><a className="brand" href="#home"><span className="brand-mark"><Bot size={19} /></span><span>Nika<span className="brand-light">Bot</span></span></a><span>Made for communities, with care.</span><div><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="#support">Support</a></div><small>© {new Date().getFullYear()} NikaBot</small></footer>
    </div>
  );
}
