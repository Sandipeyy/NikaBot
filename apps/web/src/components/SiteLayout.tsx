import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "./Brand";
import ThemeToggle from "./ThemeToggle";
import { Link, usePath } from "./router";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Commands", href: "/commands" },
  { label: "Status", href: "/status" },
  { label: "Blog", href: "/blog" },
  { label: "Changelog", href: "/changelog" },
  { label: "Support", href: "/support" },
];

const footerLinks = [
  { label: "Blog", href: "/blog" },
  { label: "Changelog", href: "/changelog" },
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
  useEffect(() => {
    document.title = title ? `${title} — NikaBot` : "NikaBot — Your Discord, better together";
  }, [title]);

  return (
    <div className="site">
      <a className="skip-link" href="#content">Skip to content</a>
      <SiteHeader />
      <main className="container page" id="content">{children}</main>
      <SiteFooter />
    </div>
  );
}
