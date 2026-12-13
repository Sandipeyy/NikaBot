# Release QA checklist

Use this checklist before treating a website release as complete. Automated CI checks validate TypeScript and the production website build; they do not replace browser checks against the deployed services.

## Automated checks

- [ ] GitHub Actions completes dependency installation.
- [ ] Website and API TypeScript checks pass.
- [ ] Vite production build completes.

## Public website

- [ ] Homepage loads and its navigation links resolve.
- [ ] Mobile navigation opens, closes and follows its links.
- [ ] Command directory search and category filters work with the existing command catalogue.
- [ ] Blog index filters articles by topic.
- [ ] Every blog article opens directly and its back links work.
- [ ] Credits page shows the maintainer links and current infrastructure details.
- [ ] Status page loads the Worker `/status` response.
- [ ] Unknown status is shown when the bot heartbeat is missing or stale.
- [ ] Support, Privacy and Terms routes load directly.
- [ ] Footer and cross-page links resolve.
- [ ] Pages remain usable at narrow mobile widths and desktop widths.
- [ ] Reduced-motion preferences are respected.

## Search and social metadata

- [ ] `/robots.txt` returns plain text and points to the production sitemap.
- [ ] `/sitemap.xml` returns valid XML and lists only public canonical routes.
- [ ] Homepage, command, status, blog, credits, support and legal pages return route-specific titles and descriptions in the initial HTML response.
- [ ] Each blog article returns its own canonical URL, Open Graph/Twitter metadata and BlogPosting JSON-LD.
- [ ] The dashboard returns a `noindex,nofollow` directive and is not listed in the sitemap.
- [ ] Social preview cards show the expected title, description and image.
- [ ] Submit the sitemap in Google Search Console and inspect important URLs after production deployment.
- [ ] The Google Search Console verification meta tag is present in the initial HTML response on the production domain; complete HTML-tag verification after deployment.

## Discord dashboard

- [ ] Signed-out users are offered Discord sign-in.
- [ ] Discord OAuth returns to the dashboard.
- [ ] The dashboard loads the signed-in profile and manageable servers.
- [ ] Servers confirmed not to have the bot are unavailable for configuration.
- [ ] If the bot heartbeat is missing or stale, presence is shown as unconfirmed rather than treating every server as bot-free; selecting a server still checks the live settings service.
- [ ] Selecting a server loads its supported settings.
- [ ] Saving a supported setting returns a clear success or error message.
- [ ] Signing out ends the current website session.
- [ ] Unauthorized users cannot save settings by changing browser-side values.

## Deployment configuration

- [ ] Render Web Service uses the repository root and the commands in `render.yaml`.
- [ ] Render has the public `VITE_API_URL` build variable and the site has been rebuilt after changes.
- [ ] Worker has the production `APP_ORIGIN`, Discord OAuth values and required secrets.
- [ ] Worker has D1 binding `DB` and KV binding `STATUS_KV`.
- [ ] Discord Developer Portal redirect URL exactly matches Worker `DISCORD_REDIRECT_URI`.
- [ ] Private bot service URL and shared dashboard/heartbeat tokens match the Worker configuration.
- [ ] The bot sends a current authenticated heartbeat.

## Known scope limits

- Historical uptime percentages, latency charts and incident timelines are not implemented.
- The dashboard only exposes settings supported by the existing private bot service.
- Verification configuration is saved by the dashboard; posting a verification panel still uses the in-server `/verify_setup` command.
- A successful website build does not prove that production OAuth, bot settings or heartbeat delivery work. Those require live checks.
