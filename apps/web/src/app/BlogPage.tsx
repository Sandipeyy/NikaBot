import { useState } from "react";
import { ArrowRight } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Link } from "../components/router";
import "../styles/blog-credits.css";

type Topic = "Engineering" | "Guides" | "Community";

type Post = {
  slug: string;
  topic: Topic;
  title: string;
  summary: string;
  date: string;
  readTime: string;
  author: string;
  featured?: boolean;
  /** Set once the article page exists; posts without it are listed without a link. */
  href?: string;
};

const posts: Post[] = [
  {
    slug: "calmer-companion",
    topic: "Community",
    title: "Designing a calmer companion for Discord communities",
    summary: "Why we moved away from noisy dark dashboards toward clear typography, honest status signals, and server settings that stay out of your way.",
    date: "6 Dec 2026",
    readTime: "4 min read",
    author: "Sandipeyy",
    featured: true,
  },
  {
    slug: "edge-api",
    topic: "Engineering",
    title: "Splitting our edge API across Cloudflare Workers, D1, and KV",
    summary: "How NikaBot separates OAuth session storage from 60-second bot heartbeats while keeping browser credentials isolated.",
    date: "28 Nov 2026",
    readTime: "5 min read",
    author: "Sandipeyy",
  },
  {
    slug: "verify-guide",
    topic: "Guides",
    title: "Setting up /verify_setup without locking out new members",
    summary: "A practical checklist for pairing your verification channel and role in the dashboard before posting the in-server panel.",
    date: "14 Nov 2026",
    readTime: "3 min read",
    author: "Sandipeyy",
  },
  {
    slug: "status-philosophy",
    topic: "Engineering",
    title: "Why our status page only reports live heartbeats",
    summary: "Choosing honest, real-time operational signals over synthetic uptime bars until persistent incident history is ready.",
    date: "2 Nov 2026",
    readTime: "4 min read",
    author: "Sandipeyy",
  },
];

const topics: Array<"All" | Topic> = ["All", "Engineering", "Guides", "Community"];

function ReadLink({ post, label }: { post: Post; label: string }) {
  if (!post.href) return null;
  return (
    <Link className="text-link" href={post.href}>
      {label} <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

export default function BlogPage() {
  const [topic, setTopic] = useState<"All" | Topic>("All");
  const visible = posts.filter((post) => topic === "All" || post.topic === topic);
  const featured = visible.find((post) => post.featured);
  const rest = visible.filter((post) => post !== featured);

  return (
    <SiteLayout title="Blog">
      <section className="page-head page-head--ruled">
        <div className="page-head__copy">
          <span className="eyebrow">Journal &amp; guides</span>
          <h1>Notes from building NikaBot.</h1>
          <p>Architecture deep dives, server setup guides, and design decisions behind the bot and its web dashboard.</p>
        </div>
        <div className="chips" role="group" aria-label="Blog topics">
          {topics.map((item) => (
            <button key={item} type="button" aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</button>
          ))}
        </div>
      </section>

      {featured && (
        <article className="card blog-featured">
          <div className="blog-featured__copy">
            <div className="post-meta">
              <span className="tag tag--category">Featured</span>
              <span className="post-meta__topic">{featured.topic}</span>
              <span className="post-meta__date tabular">{featured.date} · {featured.readTime}</span>
            </div>
            <h2>{featured.title}</h2>
            <p>{featured.summary}</p>
            <div className="post-foot">
              <span className="post-author">
                <span aria-hidden="true">{featured.author.slice(0, 1)}</span>
                {featured.author}
              </span>
              <ReadLink post={featured} label="Read article" />
            </div>
          </div>
          <div className="blog-featured__emblem">
            <img src="/logo.png" alt="" width={112} height={112} />
            <p>Introducing the new NikaBot emblem and Botanical Editorial design system.</p>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <section className="blog-grid" aria-label="Recent articles">
          {rest.map((post) => (
            <article className="card blog-card" key={post.slug}>
              <div className="blog-card__body">
                <div className="post-meta">
                  <span className="post-meta__topic">{post.topic}</span>
                  <span className="post-meta__date tabular">{post.date}</span>
                </div>
                <h2>{post.title}</h2>
                <p>{post.summary}</p>
              </div>
              <div className="post-foot">
                <span className="tabular">{post.readTime}</span>
                <ReadLink post={post} label="Read" />
              </div>
            </article>
          ))}
        </section>
      )}
    </SiteLayout>
  );
}
