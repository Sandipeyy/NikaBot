import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import { Link, usePath } from "./router";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Commands", href: "/commands" },
  { label: "Status", href: "/status" },
  { label: "Changelog", href: "/changelog" },
  { label: "Support", href: "/support" },
];

const footerLinks = [
  { label: "Changelog", href: "/changelog" },
  { label: "Support", href: "/support" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

const pageDescriptions: Record<string, string> = {
  "/": "Meet NikaBot, a Discord bot built to bring music, moderation and practical community tools together in one thoughtful experience.",
  "/commands": "Explore NikaBot's command directory, including available commands, descriptions, aliases and usage requirements.",
  "/status": "Check NikaBot service health and the latest reported status for its bot and website API.",
  "/changelog": "Read the latest NikaBot website and service updates, improvements and fixes.",
  "/support": "Find NikaBot support resources, check service status, report website issues or contact the maintainer on Discord.",
  "/privacy": "Read the NikaBot privacy policy and learn how information is handled when using the website and services.",
  "/terms": "Review the terms that apply when using the NikaBot website and related services.",
  "/dashboard": "Manage the NikaBot settings for Discord servers where you have the required permissions.",
};

function setMeta(selector: string, attribute: string, value: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement("meta");
    const [key, expected] = selector.match(/\[(name|property)="([^"]+)"\]/)?.slice(1) ?? [];
    if (key && expected) element.setAttribute(key, expected);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

function SiteHeader() {
  const path = usePath();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Brand />
        <nav className={open ? "site-nav is-open" : "site-nav"} id="site-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={path === item.href ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          <Link className="btn btn--primary site-nav__cta" href="/dashboard">
            Open dashboard <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </nav>
        <div className="site-header__actions">
          <ThemeToggle />
          <button
            className="nav-toggle"
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="site-navigation"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <img src="/logo.png" alt="" width={24} height={24} />
          <span>NikaBot · Made for communities, with care.</span>
        </div>
        <nav aria-label="Footer navigation">
          {footerLinks.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
          <span>© {new Date().getFullYear()} NikaBot</span>
        </nav>
      </div>
    </footer>
  );
}

export default function SiteLayout({ title, children }: { title?: string; children: ReactNode }) {
  const path = usePath();

  useEffect(() => {
    const pageTitle = path === "/"
      ? "NikaBot — Discord Bot for Music, Moderation & Community Tools"
      : `${title ?? "NikaBot"} — NikaBot`;
    const description = pageDescriptions[path] ?? pageDescriptions["/"];
    const canonicalUrl = `https://nika.is-a.bot${path === "/" ? "/" : path}`;

    document.title = pageTitle;
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "content", canonicalUrl);
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "content", description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    setMeta('meta[name="robots"]', "content", path === "/dashboard" ? "noindex, nofollow" : "index, follow, max-image-preview:large");
  }, [path, title]);

  return (
    <div className="site">
      <a className="skip-link" href="#content">Skip to content</a>
      <SiteHeader />
      <main className="container page" id="content">{children}</main>
      <SiteFooter />
    </div>
  );
}