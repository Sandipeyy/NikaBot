import { ArrowLeft, ArrowRight } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { Link, usePath } from "../components/router";
import { posts } from "./blogPosts";
import BlogAuthor from "../components/BlogAuthor";
import "../styles/blog-credits.css";

export default function BlogArticlePage() {
  const slug = usePath().slice("/blog/".length);
  const post = posts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <SiteLayout title="Article not found">
        <section className="card blog-not-found">
          <span className="eyebrow">NikaBot journal</span>
          <h1>That article isn't here.</h1>
          <p>The link may be old, or the article may have moved.</p>
          <Link className="text-link" href="/blog"><ArrowLeft size={16} /> Back to the blog</Link>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout title={post.title}>
      <article className="blog-article">
        <Link className="text-link blog-back" href="/blog"><ArrowLeft size={16} aria-hidden="true" /> All articles</Link>
        <header className="blog-article__head">
          <div className="post-meta">
            <span className="tag tag--category">{post.topic}</span>
            <span className="post-meta__date tabular">{post.date} · {post.readTime}</span>
          </div>
          <h1>{post.title}</h1>
          <p>{post.summary}</p>
          <BlogAuthor name={post.author} />
        </header>
        <div className="card blog-article__content">
          {post.sections.map((section, index) => (
            <section className="blog-article__section" key={index}>
              {section.heading && <h2>{section.heading}</h2>}
              {section.paragraphs?.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
              {section.bullets && <ul>{section.bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
              {section.links && <ul className="blog-article__links">{section.links.map((link) => <li key={link.url}><a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a></li>)}</ul>}
              {section.note && <aside className="blog-article__note">{section.note}</aside>}
            </section>
          ))}
          <footer className="blog-article__footer">
            <Link className="text-link" href="/blog"><ArrowLeft size={16} aria-hidden="true" /> Back to all articles</Link>
            <Link className="text-link" href="/credits">Meet the maintainer <ArrowRight size={16} aria-hidden="true" /></Link>
          </footer>
        </div>
      </article>
    </SiteLayout>
  );
}
