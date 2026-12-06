import SiteLayout from "../components/SiteLayout";

type Entry = { heading: string; items: string[] };

const entries: Entry[] = [
  {
    heading: "December 6, 2026",
    items: [
      "Implemented automated bot heartbeat reporting for live service monitoring.",
      "Connected the bot's status reporting system to the website API.",
      "Added authenticated heartbeat requests and automatic reporting intervals.",
      "Integrated Cloudflare KV for storing live status data.",
      "Expanded public-page metadata, canonical URLs, and structured website information for search and link previews.",
      "Improved command-directory guidance and added practical support answers for common setup and troubleshooting questions.",
      "Added heartbeat expiration handling to prevent outdated status from appearing operational.",
      "Expanded the website's live status integration.",
    ],
  },
  {
    heading: "December 5, 2026",
    items: [
      "Completed the major public website redesign.",
      "Reworked the homepage, navigation, typography, and overall visual identity.",
      "Introduced a dedicated live service status page.",
      "Added a searchable commands directory.",
      "Redesigned the dashboard experience.",
      "Added dedicated Changelog, Support, and Legal pages.",
      "Improved responsive layouts across mobile, tablet, and desktop.",
      "Updated project documentation and deployment guidance.",
    ],
  },
  {
    heading: "Earlier Development",
    items: [
      "Established NikaBot as a multi-purpose Discord bot with moderation, server management, and community utilities.",
      "Developed welcome messages, logging, AutoMod, tickets, suggestions, and reaction roles.",
      "Built an economy and progression experience with daily rewards, inventory, hunting, collectible creatures, rarity mechanics, zoo management, and battles.",
      "Expanded the command system with slash commands and text-based commands.",
      "Developed music playback functionality with a dedicated Lavalink-based audio architecture.",
      "Worked on YouTube music support, queue management, and playback controls.",
      "Established separate hosting responsibilities for the bot, audio service, and website backend.",
      "Introduced Discord OAuth integration and the foundation for a web-based management dashboard.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <SiteLayout title="Changelog">
      <section className="page-head">
        <div className="page-head__copy">
          <span className="eyebrow">Release notes</span>
          <h1>NikaBot — Changelog</h1>
        </div>
      </section>

      <section className="releases" aria-label="Changelog entries">
        {entries.map((entry) => (
          <article className="card release" key={entry.heading}>
            <h2 className="release__date">{entry.heading}</h2>
            <div className="release__body">
              <ul>
                {entry.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </section>
    </SiteLayout>
  );
}
