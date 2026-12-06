import { useState } from "react";
import { ArrowRight, ArrowUpRight, Bug, BookOpen, ChevronDown, HeartPulse, MessageCircle, ShieldCheck } from "lucide-react";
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

const faqs = [
  {
    question: "How do I get started with NikaBot?",
    answer: <>Add NikaBot to your Discord server, make sure it has the permissions it needs, then use <code>/help</code> or <code>Nika help</code> to browse commands.</>,
  },
  {
    question: "Why can't I use a command?",
    answer: <>Check the command's access level in the command directory and confirm that NikaBot can access the channel. Server staff commands require the appropriate server permissions.</>,
  },
  {
    question: "How do I open the dashboard?",
    answer: <>Choose Open dashboard and sign in with Discord. The server must be one you can manage, and NikaBot must already be in it.</>,
  },
  {
    question: "Why is a bot service showing no recent data?",
    answer: <>The status page has not received a recent heartbeat. This does not by itself confirm an outage; check again shortly or contact support if it continues.</>,
  },
  {
    question: "What should I include in a bug report?",
    answer: <>Share the page or command, the steps that caused the issue, the approximate time, and any non-sensitive error message. Never share passwords, tokens, session cookies, or private credentials.</>,
  },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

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

      <section className="notice support-faq" aria-labelledby="support-faq-title">
        <h2 id="support-faq-title" className="support-faq__title">Frequently asked questions</h2>
        <div className="support-faq__list">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            const answerId = `support-faq-answer-${index}`;
            return (
              <article className={isOpen ? "support-faq__item is-open" : "support-faq__item"} key={faq.question}>
                <h3>
                  <button
                    className="support-faq__question"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </button>
                </h3>
                <div className="support-faq__answer" id={answerId} aria-hidden={!isOpen}>
                  <div className="support-faq__answer-inner">
                    <p>{faq.answer}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}