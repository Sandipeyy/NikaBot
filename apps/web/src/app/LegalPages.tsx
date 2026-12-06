import type { ReactNode } from "react";
import SiteLayout from "../components/SiteLayout";

const effectiveDate = "6 December 2026";

function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <SiteLayout title={title}>
      <section className="page-head">
        <div className="page-head__copy">
          <span className="eyebrow">Legal</span>
          <h1>{title}</h1>
          <p>{intro}</p>
        </div>
        <span className="tag">Effective date: {effectiveDate}</span>
      </section>
      <div className="legal">{children}</div>
    </SiteLayout>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" intro="What the NikaBot website handles when you browse the site or sign in with Discord.">
      <section className="legal-section"><h2>Information handled</h2><p>Public pages can be viewed without signing in. If you use Discord sign-in, the website API receives your Discord user ID, username, display name and avatar information, along with the OAuth access token needed to request your profile and server list.</p><p>The dashboard requests the Discord identify and guilds permissions. It uses the server list and permission information to show servers you can manage and to authorize server settings requests.</p></section>
      <section className="legal-section"><h2>Sessions and security</h2><p>The API creates a browser session using a secure, HttpOnly cookie. The OAuth access token is encrypted before it is stored by the API. Session records have an expiry, and signing out removes the current session record. OAuth sign-in state is stored temporarily to protect the sign-in flow.</p><p>Do not share your browser session, Discord credentials or private bot credentials. No internet service can guarantee absolute security.</p></section>
      <section className="legal-section"><h2>Operational status</h2><p>The bot sends an authenticated heartbeat to the website API. The status service stores the latest heartbeat, including the time and server identifiers supplied by the bot, so the dashboard can determine where the bot is present. The heartbeat storage is configured with a one-day expiry.</p></section>
      <section className="legal-section"><h2>Third-party services</h2><p>Discord provides authentication and server information. The website, API and bot are hosted by separate infrastructure providers. Their services may process technical information under their own privacy terms.</p></section>
      <section className="legal-section"><h2>Cookies</h2><p>The sign-in flow uses a short-lived OAuth state cookie and the dashboard uses a session cookie. These are required for authentication and are not used for advertising.</p></section>
      <section className="legal-section"><h2>Your choices</h2><p>You can use public pages without signing in. You can end your current dashboard session by signing out. To revoke the website's Discord authorization, review connected applications in your Discord account settings. Signing out removes the current session but does not itself revoke the Discord authorization.</p></section>
      <section className="legal-section"><h2>Policy changes</h2><p>This page may be updated as the website's data handling changes. The effective date above will be revised when material changes are made.</p></section>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="Terms of use" intro="A few straightforward rules for using the NikaBot website and dashboard.">
      <section className="legal-section"><h2>Using the service</h2><p>Use NikaBot and its website lawfully and respectfully. Do not attempt to disrupt the service, bypass access controls, abuse the API, or interfere with other Discord communities.</p></section>
      <section className="legal-section"><h2>Discord accounts and permissions</h2><p>You are responsible for the security of your Discord account and for the actions taken through it. Dashboard access depends on Discord authentication and the permissions you hold in each server. Server settings should only be changed when you are authorized to manage that server.</p></section>
      <section className="legal-section"><h2>Availability and changes</h2><p>NikaBot is provided on an as-available basis. Features may change, be temporarily unavailable or be discontinued. The public status page reports the latest available operational signals and is not a guarantee of uninterrupted service.</p></section>
      <section className="legal-section"><h2>Acceptable use</h2><p>Do not use NikaBot to harass people, violate Discord's rules, distribute unlawful content, or attempt unauthorized access to accounts, servers or infrastructure. You remain responsible for your community and the way you use the bot.</p></section>
      <section className="legal-section"><h2>Third-party services</h2><p>Discord and the hosting providers operate independently and are subject to their own terms. NikaBot does not control their availability or policies.</p></section>
      <section className="legal-section"><h2>Updates to these terms</h2><p>These terms may be revised as the service changes. Continued use after an updated effective date means you accept the revised terms.</p></section>
    </LegalPage>
  );
}
