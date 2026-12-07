import { useState } from "react";
import { ArrowRight } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Link } from "../components/router";
import { posts, topics } from "./blogPosts";
import BlogAuthor from "../components/BlogAuthor";
import "../styles/blog-credits.css";

export default function BlogPage() {
  const [topic, setTopic] = useState<(typeof topics)[number]>("All");
  const visible = posts.filter((post) => topic === "All" || post.topic === topic);
  const featured = visible.find((post) => post.featured);
  const rest = visible.filter((post) => post !== featured);

  return (
    <SiteLayout title="Blog">
      <section className="page-head page-head--ruled">
        <div className="page-head__copy">
          <span className="eyebrow">From the workshop</span>
          <h1>Things we're building at NikaBot.</h1>
          <p>Notes from the actual work behind the bot: how the services fit together, how the dashboard works, and what we're improving along the way.</p>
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
              <BlogAuthor name={featured.author} />
              <Link className="text-link" href={"/blog/" + featured.slug}>Read article <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className="blog-featured__emblem">
            <img src="/logo.png" alt="" width={112} height={112} />
            <p>Built in public, one useful improvement at a time.</p>
          </div>
        </article>
      )}

      <section className="blog-grid" aria-label="Articles">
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
              <BlogAuthor name={post.author} />
              <span className="tabular">{post.readTime}</span>
              <Link className="text-link" href={"/blog/" + post.slug}>Read article <ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </article>
        ))}
      </section>
    </SiteLayout>
  );
}
