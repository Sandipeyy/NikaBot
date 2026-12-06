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
    description: "See the latest heartbeat information for NikaBot and the website API.",
    label: "View live status",
    href: "/status",
  },
  {
    icon: Bug,
    title: "Report a website issue",
    description: "For reproducible website bugs, share the page, what you expected, and what happened.",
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
    description: "Make sure the Discord account has permission to manage the server and that NikaBot is added to it.",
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
          <p>Find the right place to get help with the website, dashboard, or a NikaBot issue.</p>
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
    </SiteLayout>
  );
}