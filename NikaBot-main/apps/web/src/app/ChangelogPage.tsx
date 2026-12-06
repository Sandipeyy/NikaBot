import SiteLayout from "../components/SiteLayout";

type Release = { date: string; tag: string; title: string; description: string; details: string[] };

const releases: Release[] = [
  {
    date: "6 December 2026",
    tag: "Website & Identity",
    title: "A clearer way to manage your server",
    description: "The NikaBot website received a refreshed dashboard and public service pages.",
    details: [
      "Reworked the dashboard workspace and server navigation.",
      "Improved the command directory search and filtering experience.",
      "Introduced a live service status page with automatic 60-second refresh.",
    ],
  },
  {
    date: "6 December 2026",
    tag: "Foundation",
    title: "A new home for NikaBot",
    description: "The public website was rebuilt around a consistent design system.",
    details: [
      "Introduced a responsive homepage and shared visual foundations.",
      "Updated typography, navigation, and accessibility states.",
      "Documented the website, API, and deployment layout.",
    ],
  },
];

export default function ChangelogPage() {
  return (
    <SiteLayout title="Changelog">
      <section className="page-head">
        <div className="page-head__copy">
          <span className="eyebrow">Release notes</span>
          <h1>Product updates</h1>
          <p>A record of changes to the NikaBot website, dashboard, and companion tools.</p>
        </div>
        <span className="tag tabular">{releases.length} releases</span>
      </section>

      <section className="releases" aria-label="Releases">
        {releases.map((release) => (
          <article className="card release" key={release.title}>
            <div className="release__meta">
              <span className="release__date">{release.date}</span>
              <span className="tag tag--category">{release.tag}</span>
            </div>
            <div className="release__body">
              <h2>{release.title}</h2>
              <p>{release.description}</p>
              <ul>
                {release.details.map((detail) => <li key={detail}>{detail}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </section>

      <p className="footnote">
        These notes describe website changes. They do not imply that every planned bot feature or dashboard control is available.
      </p>
    </SiteLayout>
  );
}
