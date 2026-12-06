import { ArrowLeft, ArrowUpRight, BookOpen, CircleHelp, Github, ShieldCheck, Leaf } from "lucide-react";
import type { ReactNode } from "react";

type Entry = { date: string; title: string; description: string; details: string[] };

const updates: Entry[] = [
  {
    date: "6 December 2026",
    title: "A clearer way to manage your server",
    description: "The NikaBot website received a refreshed dashboard and public service pages.",
    details: ["Reworked the dashboard workspace and server navigation.", "Improved the command directory search and filtering experience.", "Introduced a live service status page with automatic refresh."],
  },
  {
    date: "6 December 2026",
    title: "A new home for NikaBot",
    description: "The public website was rebuilt around a consistent design system.",
    details: ["Introduced a responsive homepage and shared visual foundations.", "Updated typography, navigation and accessibility states.", "Documented the website, API and deployment layout."],
  },
];

function Brand() {
  return <a className="brand" href="/" aria-label="NikaBot home"><span className="brand-mark"><Leaf size={20} strokeWidth={1.9} /></span><span>Nika<span className="brand-light">Bot</span></span></a>;
}

function InfoLayout({ eyebrow, title, accent, intro, children }: {
  eyebrow: string; title: string; accent: string; intro: string; children: ReactNode;
}) {
  return (
    <div className="info-page">
      <header className="info-header"><Brand /><nav aria-label="Page navigation"><a href="/commands">Commands</a><a href="/status">Status</a><a href="/dashboard">Dashboard</a></nav><a className="info-back" href="/"><ArrowLeft size={14} /> Home</a></header>
      <main className="info-main">
        <div className="info-eyebrow">{eyebrow}</div>
        <h1>{title} <span>{accent}</span></h1>
        <p className="info-intro">{intro}</p>
        <div className="info-content">{children}</div>
      </main>
      <footer className="info-footer"><Brand /><span>Made for communities, with care.</span><div><a href="/changelog">Changelog</a><a href="/support">Support</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div><small>© {new Date().getFullYear()} NikaBot</small></footer>
    </div>
  );
}

export function ChangelogPage() {
  return <InfoLayout eyebrow="NIKABOT / WHAT'S NEW" title="Product" accent="updates." intro="A record of changes to the NikaBot website and the tools around it.">
    <div className="info-section-head"><div><span className="section-kicker">RELEASE NOTES</span><h2>Recent updates</h2></div><span className="info-count">{updates.length} entries</span></div>
    <div className="changelog-list">{updates.map((entry) => <article className="changelog-entry" key={entry.title}><div className="changelog-date">{entry.date}</div><div><h3>{entry.title}</h3><p>{entry.description}</p><ul>{entry.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></div></article>)}</div>
    <p className="info-footnote">These notes describe website changes. They do not imply that every planned bot feature or dashboard control is available.</p>
  </InfoLayout>;
}

export function SupportPage() {
  return <InfoLayout eyebrow="NIKABOT / HELP" title="Here when" accent="you need us." intro="Find the right place to get help with the website, dashboard or a NikaBot issue.">
    <div className="info-card-grid">
      <article className="info-card"><span><BookOpen size={20}/></span><h2>Read the command guide</h2><p>Look up documented commands, supported formats, aliases and access requirements.</p><a href="/commands">Browse commands <ArrowUpRight size={14}/></a></article>
      <article className="info-card"><span><ShieldCheck size={20}/></span><h2>Check service status</h2><p>See the latest heartbeat information for NikaBot and the website API.</p><a href="/status">View live status <ArrowUpRight size={14}/></a></article>
      <article className="info-card"><span><Github size={20}/></span><h2>Report a website issue</h2><p>For reproducible website bugs, share the page, what you expected and what happened. Never include tokens or private account data.</p><a href="https://github.com/Sandipeyy/NikaBot/issues" target="_blank" rel="noreferrer">Open GitHub issues <ArrowUpRight size={14}/></a></article>
      <article className="info-card"><span><CircleHelp size={20}/></span><h2>Dashboard sign-in</h2><p>Make sure the Discord account has permission to manage the server and that NikaBot is added to it.</p><a href="/dashboard">Open dashboard <ArrowUpRight size={14}/></a></article>
    </div>
    <div className="info-callout"><strong>When reporting a problem</strong><p>Include the command or page involved, the approximate time, and any non-sensitive error message. Do not post Discord access tokens, passwords, session cookies or bot credentials.</p></div>
  </InfoLayout>;
}

export function PrivacyPage() {
  return <InfoLayout eyebrow="NIKABOT / LEGAL" title="Privacy" accent="policy." intro="What the NikaBot website handles when you browse the site or sign in with Discord.">
    <p className="info-effective">Effective date: 6 December 2026</p>
    <section className="legal-section"><h2>Information handled</h2><p>Public pages can be viewed without signing in. If you use Discord sign-in, the website API receives your Discord user ID, username, display name and avatar information, along with the OAuth access token needed to request your profile and server list.</p><p>The dashboard requests the Discord identify and guilds permissions. It uses the server list and permission information to show servers you can manage and to authorize server settings requests.</p></section>
    <section className="legal-section"><h2>Sessions and security</h2><p>The API creates a browser session using a secure, HttpOnly cookie. The OAuth access token is encrypted before it is stored by the API. Session records have an expiry, and signing out removes the current session record. OAuth sign-in state is stored temporarily to protect the sign-in flow.</p><p>Do not share your browser session, Discord credentials or private bot credentials. No internet service can guarantee absolute security.</p></section>
    <section className="legal-section"><h2>Operational status</h2><p>The bot sends an authenticated heartbeat to the website API. The status service stores the latest heartbeat, including the time and server identifiers supplied by the bot, so the dashboard can determine where the bot is present. The heartbeat storage is configured with a one-day expiry.</p></section>
    <section className="legal-section"><h2>Third-party services</h2><p>Discord provides authentication and server information. The website, API and bot are hosted by separate infrastructure providers. Their services may process technical information under their own privacy terms.</p></section>
    <section className="legal-section"><h2>Cookies</h2><p>The sign-in flow uses a short-lived OAuth state cookie and the dashboard uses a session cookie. These are required for authentication and are not used for advertising.</p></section>
    <section className="legal-section"><h2>Your choices</h2><p>You can use public pages without signing in. You can end your current dashboard session by signing out. To revoke the website's Discord authorization, review connected applications in your Discord account settings. Signing out removes the current session but does not itself revoke the Discord authorization.</p></section>
    <section className="legal-section"><h2>Policy changes</h2><p>This page may be updated as the website's data handling changes. The effective date above will be revised when material changes are made.</p></section>
  </InfoLayout>;
}

export function TermsPage() {
  return <InfoLayout eyebrow="NIKABOT / LEGAL" title="Terms of" accent="use." intro="A few straightforward rules for using the NikaBot website and dashboard.">
    <p className="info-effective">Effective date: 6 December 2026</p>
    <section className="legal-section"><h2>Using the service</h2><p>Use NikaBot and its website lawfully and respectfully. Do not attempt to disrupt the service, bypass access controls, abuse the API, or interfere with other Discord communities.</p></section>
    <section className="legal-section"><h2>Discord accounts and permissions</h2><p>You are responsible for the security of your Discord account and for the actions taken through it. Dashboard access depends on Discord authentication and the permissions you hold in each server. Server settings should only be changed when you are authorized to manage that server.</p></section>
    <section className="legal-section"><h2>Availability and changes</h2><p>NikaBot is provided on an as-available basis. Features may change, be temporarily unavailable or be discontinued. The public status page reports the latest available operational signals and is not a guarantee of uninterrupted service.</p></section>
    <section className="legal-section"><h2>Acceptable use</h2><p>Do not use NikaBot to harass people, violate Discord's rules, distribute unlawful content, or attempt unauthorized access to accounts, servers or infrastructure. You remain responsible for your community and the way you use the bot.</p></section>
    <section className="legal-section"><h2>Third-party services</h2><p>Discord and the hosting providers operate independently and are subject to their own terms. NikaBot does not control their availability or policies.</p></section>
    <section className="legal-section"><h2>Updates to these terms</h2><p>These terms may be revised as the service changes. Continued use after an updated effective date means you accept the revised terms.</p></section>
  </InfoLayout>;
}
