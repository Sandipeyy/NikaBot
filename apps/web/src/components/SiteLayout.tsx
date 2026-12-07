import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import { Link, usePath } from "./router";
import seoConfig from "../app/seoConfig.json";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Commands", href: "/commands" },
  { label: "Status", href: "/status" },
  { label: "Blog", href: "/blog" },
  { label: "Support", href: "/support" },
];

const footerLinks = [
  { label: "Blog", href: "/blog" },
  { label: "Support", href: "/support" },
  { label: "Credits", href: "/credits" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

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
            <Link key={item.href} href={item.href} aria-current={path === item.href || (item.href === "/blog" && path.startsWith("/blog/")) ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          <Link className="btn btn--primary site-nav__cta" href="/dashboard">Open dashboard <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </nav>
        <div className="site-header__actions">
          <ThemeToggle />
          <button className="nav-toggle" type="button" onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="site-navigation">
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
          <span>NikaBot · Made for communities, with love.</span>
        </div>
        <nav aria-label="Footer navigation">
          {footerLinks.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}
          <span>© {new Date().getFullYear()} NikaBot</span>
        </nav>
      </div>
    </footer>
  );
}

export default function SiteLayout({ title, children }: { title?: string; children: ReactNode }) {
  const path = usePath();
  useEffect(() => {
    const pages = seoConfig as Record<string, { title: string; description: string; robots?: string }>;
    const entry = pages[path] ?? {
      title: title ? title + " — NikaBot" : "NikaBot — Your Discord, better together",
      description: "NikaBot brings practical tools and support to Discord communities."
    };
    const pageTitle = entry.title;
    const description = entry.description;
    const canonical = "https://nika.is-a.bot" + (path === "/" ? "/" : path);
    const image = "https://nika.is-a.bot/logo.png";
    document.title = pageTitle;

    const setMeta = (selector: string, attribute: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement("meta");
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, value);
    };

    setMeta('meta[name="description"]', "name", "description");
    setMeta('meta[name="description"]', "content", description);
    setMeta('meta[name="robots"]', "name", "robots");
    setMeta('meta[name="robots"]', "content", entry.robots ?? "index,follow,max-image-preview:large");
    setMeta('meta[property="og:type"]', "property", path.startsWith("/blog/") ? "article" : "website");
    setMeta('meta[property="og:title"]', "property", "og:title");
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "property", "og:description");
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:url"]', "property", "og:url");
    setMeta('meta[property="og:url"]', "content", canonical);
    setMeta('meta[property="og:image"]', "property", "og:image");
    setMeta('meta[property="og:image"]', "content", image);
    setMeta('meta[property="og:image:alt"]', "property", "og:image:alt");
    setMeta('meta[property="og:image:alt"]', "content", "NikaBot logo");
    setMeta('meta[name="twitter:card"]', "name", "twitter:card");
    setMeta('meta[name="twitter:card"]', "content", "summary_large_image");
    setMeta('meta[name="twitter:image"]', "name", "twitter:image");
    setMeta('meta[name="twitter:image"]', "content", image);
    setMeta('meta[name="twitter:title"]', "name", "twitter:title");
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description");
    setMeta('meta[name="twitter:description"]', "content", description);

    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;

    const organization = {
      "@type": "Organization",
      name: "NikaBot",
      url: "https://nika.is-a.bot",
      logo: { "@type": "ImageObject", url: image }
    };
    const website = {
      "@type": "WebSite",
      name: "NikaBot",
      url: "https://nika.is-a.bot",
      publisher: organization
    };
    const schema = path.startsWith("/blog/")
      ? {
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: pageTitle,
          description,
          author: { "@type": "Person", name: "Sandipeyy", url: "https://sandipgg.is-a.dev/" },
          publisher: organization,
          mainEntityOfPage: canonical,
          image,
          datePublished: "2026-12-07",
          dateModified: "2026-12-07"
        }
      : path === "/"
        ? { "@context": "https://schema.org", "@graph": [organization, website, { "@type": "WebPage", name: pageTitle, description, url: canonical, isPartOf: website }] }
        : {
            "@context": "https://schema.org",
            "@type": path === "/blog" ? "Blog" : "WebPage",
            name: pageTitle,
            description,
            url: canonical,
            isPartOf: website,
            publisher: organization
          };
    let schemaScript = document.getElementById("nika-page-schema") as HTMLScriptElement | null;
    if (!schemaScript) {
      schemaScript = document.createElement("script");
      schemaScript.id = "nika-page-schema";
      schemaScript.type = "application/ld+json";
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify(schema);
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
