import { ArrowRight, ArrowUpRight, Bug, BookOpen, HeartPulse, MessageCircle, ShieldCheck } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Link } from "../components/router";

const options = [
  {
    icon: BookOpen,
    title: "Read the command guide",
    description: "Look up documented commands, supported formats, aliases, and access requirements.",
    label: "Browse commands",
    href: "/commands",
  },
  {
    icon: HeartPulse,
    title: "Check service status",
    description: "Check the latest reported state of the bot and website API. A missing or stale bot heartbeat is shown as unknown, not assumed to be an outage.",
    label: "View live status",
    href: "/status",
  },
  {
    icon: Bug,
    title: "Report a website issue",
    description: "For website bugs, include the affected page, steps to reproduce the issue, what you expected, and what happened. Never include credentials or private account data.",
    label: "Open GitHub issues",
    href: "https://github.com/Sandipeyy/NikaBot/issues",
  },
  {
    icon: MessageCircle,
    title: "Contact on Discord",
    description: "Need a hand or want to get in touch? Send a message through the NikaBot maintainer's Discord profile.",
    label: "Open Discord profile",
    href: "https://discord.com/users/716445719807918160",
  },
  {
    icon: ShieldCheck,
    title: "Dashboard sign-in",
    description: "Sign in with the Discord account that can manage the server, and make sure NikaBot has already been added to that server.",
    label: "Open dashboard",
    href: "/dashboard",
  },
];

export default function SupportPage() {
  return (
    <SiteLayout title="Support">
      <section className="page-head">
        <div className="page-head__copy">
          <span className="eyebrow">Help &amp; troubleshooting</span>
          <h1>Here when you need us.</h1>
          <p>Find command guidance, check live service information, troubleshoot dashboard access, or report a NikaBot website issue.</p>
        </div>
      </section>

      <section className="support-grid" aria-label="Support options">
        {options.map(({ icon: Icon, ...option }) => {
          const external = option.href.startsWith("http");
          return (
            <article className="card card--interactive support-card" key={option.title}>
              <span className="icon-tile"><Icon size={20} /></span>
              <h2>{option.title}</h2>
              <p>{option.description}</p>
              <Link
                className="text-link"
                href={option.href}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {option.label} {external ? <ArrowUpRight size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
              </Link>
            </article>
          );
        })}
      </section>

      <aside className="notice">
        <strong>When reporting a problem</strong>
        <p>
          Include the command or page involved, the approximate time, and any non-sensitive error message. Do not post
          Discord access tokens, passwords, session cookies, or bot credentials.
        </p>
      </aside>

      <section className="notice" aria-labelledby="support-faq-title">
        <h2 id="support-faq-title">Frequently asked questions</h2>
        <h3>How do I get started with NikaBot?</h3>
        <p>Add NikaBot to your Discord server, make sure it has the permissions it needs, then use <code>/help</code> or <code>Nika help</code> to browse commands.</p>
        <h3>Why can't I use a command?</h3>
        <p>Check the command's access level in the command directory and confirm that NikaBot can access the channel. Server staff commands require the appropriate server permissions.</p>
        <h3>How do I open the dashboard?</h3>
        <p>Choose Open dashboard and sign in with Discord. The server must be one you can manage, and NikaBot must already be in it.</p>
        <h3>Why is a bot service showing no recent data?</h3>
        <p>The status page has not received a recent heartbeat. This does not by itself confirm an outage; check again shortly or contact support if it continues.</p>
        <h3>What should I include in a bug report?</h3>
        <p>Share the page or command, the steps that caused the issue, the approximate time, and any non-sensitive error message. Never share passwords, tokens, session cookies, or private credentials.</p>
      </section>
    </SiteLayout>
  );
}