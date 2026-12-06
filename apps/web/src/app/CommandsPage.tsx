import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Terminal } from "lucide-react";
import SiteLayout from "../components/SiteLayout";
import { commandCategories, commands, type CommandCategory } from "./commands";

type CommandMode = "all" | "slash" | "prefix";

const modes: Array<[CommandMode, string]> = [
  ["all", "All"],
  ["slash", "Slash"],
  ["prefix", "Nika prefix"],
];

export default function CommandsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | CommandCategory>("All");
  const [mode, setMode] = useState<CommandMode>("all");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName || "");
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return commands.filter((command) => {
      const matchesCategory = category === "All" || command.category === category;
      const matchesMode = mode === "all" || (mode === "slash" && command.slash) || (mode === "prefix" && command.prefix);
      const searchable = [command.name, command.description, command.category, ...command.aliases].join(" ").toLowerCase();
      return matchesCategory && matchesMode && (!term || searchable.includes(term));
    });
  }, [category, mode, query]);

  const clearFilters = () => {
    setQuery("");
    setCategory("All");
    setMode("all");
  };

  return (
    <SiteLayout title="Commands">
      <section className="page-head">
        <div className="page-head__copy">
          <span className="eyebrow">Command reference</span>
          <h1>Find the right tool for the moment.</h1>
          <p>Explore NikaBot's music, moderation, protection, and community commands. Search by name or alias, filter by category, and check each command's supported format and access level.</p>
        </div>
        <div className="card summary-card">
          <span className="icon-tile"><Terminal size={20} /></span>
          <div>
            <p className="summary-card__value tabular">{commands.length} documented</p>
            <p>Slash &amp; Nika prefix formats</p>
          </div>
        </div>
      </section>

      <section className="filters" aria-label="Command filters">
        <div className="filters__row">
          <div className="search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search commands or aliases..."
              aria-label="Search commands"
            />
            <kbd aria-hidden="true">/</kbd>
          </div>
          <div className="segmented" role="group" aria-label="Command format">
            {modes.map(([value, label]) => (
              <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)}>{label}</button>
            ))}
          </div>
        </div>

        <div className="chips" role="group" aria-label="Command categories">
          {(["All", ...commandCategories] as const).map((item) => (
            <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>
          ))}
        </div>
      </section>

      <section aria-label="Command list" className="command-section">
        <div className="results-bar">
          <span aria-live="polite" className="tabular">{filtered.length} {filtered.length === 1 ? "command" : "commands"} shown</span>
          <span>Use the examples as a guide; Discord's slash-command form shows the available options for each command.</span>
        </div>

        {filtered.length ? (
          <div className="command-grid">
            {filtered.map((command) => (
              <article className="card command-card" key={command.name}>
                <div className="command-card__top">
                  <div className="command-card__title">
                    <h2>{command.slash ? "/" + command.name : "Nika " + command.name}</h2>
                    {command.slash && <span className="tag">Slash</span>}
                    {command.prefix && <span className="tag">Nika prefix</span>}
                  </div>
                  <span className="tag tag--category">{command.category}</span>
                </div>

                <p className="command-card__description">{command.description}</p>

                <dl className="command-card__details">
                  {command.slash && <div><dt>Slash usage</dt><dd><code>{command.slashUsage}</code></dd></div>}
                  {command.prefix && <div><dt>Text usage</dt><dd><code>{command.prefixUsage}</code></dd></div>}
                  <div><dt>Access</dt><dd>{command.access}</dd></div>
                  {command.aliases.length > 0 && (
                    <div><dt>Aliases</dt><dd>{command.aliases.map((alias) => <code key={alias}>{alias}</code>)}</dd></div>
                  )}
                </dl>
              </article>
            ))}
          </div>
        ) : (
          <div className="card empty-state">
            <Search size={22} aria-hidden="true" />
            <h2>No commands found</h2>
            <p>Try another search term or clear one of the filters.</p>
            <button className="btn btn--secondary" type="button" onClick={clearFilters}>Clear filters</button>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}
