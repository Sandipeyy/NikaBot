import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Search, SlidersHorizontal, Command as CommandIcon, Leaf } from "lucide-react";
import { commandCategories, commands, type CommandCategory } from "./commands";

type CommandMode = "all" | "slash" | "prefix";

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

  const filteredCommands = useMemo(() => {
    const term = query.trim().toLowerCase();
    return commands.filter((command) => {
      const matchesCategory = category === "All" || command.category === category;
      const matchesMode = mode === "all" ||
        (mode === "slash" && command.slash) ||
        (mode === "prefix" && command.prefix);
      const searchable = [command.name, command.description, command.category, ...command.aliases]
        .join(" ").toLowerCase();
      return matchesCategory && matchesMode && (!term || searchable.includes(term));
    });
  }, [category, mode, query]);

  return (
    <div className="commands-page">
      <header className="commands-header">
        <a className="brand" href="/" aria-label="NikaBot home">
          <span className="brand-mark"><Leaf size={20} strokeWidth={1.9} /></span>
          <span>Nika<span className="brand-light">Bot</span></span>
        </a>
        <a className="commands-back" href="/">
          <ArrowLeft size={15} /> Back to home
        </a>
      </header>

      <main className="commands-main">
        <section className="commands-intro commands-intro-refresh">
          <div className="commands-intro-copy">
            <span className="section-kicker">NIKABOT / COMMAND REFERENCE</span>
            <h1>Find the right tool<br /><span>for the moment.</span></h1>
            <p>Explore the commands available in NikaBot. Search by name, browse a category or check how each command is used.</p>
            <div className="commands-summary">
              <strong>{commands.length}</strong><span>documented commands</span><i /><span>Slash and text formats</span>
            </div>
          </div>
          <div className="commands-intro-aside" aria-hidden="true">
            <span className="commands-intro-icon"><CommandIcon size={25} /></span>
            <b>One reference.<br />Everyday answers.</b>
            <small>Search · Filter · Explore</small>
          </div>
        </section>

        <section className="command-browser command-browser-refresh" aria-label="Command directory">
          <div className="command-search">
            <Search size={18} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search commands or features..."
              aria-label="Search commands"
            />
            <kbd>/</kbd>
          </div>

          <div className="command-toolbar">
            <div className="command-filter-label">
              <SlidersHorizontal size={15} /> Command format
            </div>
            <div className="command-mode-tabs" aria-label="Command type">
              {([
                ["all", "All commands"],
                ["slash", "Slash"],
                ["prefix", "Nika prefix"]
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={mode === value ? "filter-tab active" : "filter-tab"}
                  onClick={() => setMode(value)}
                  aria-pressed={mode === value}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="command-categories" aria-label="Command categories">
            <button
              type="button"
              className={category === "All" ? "category-chip selected" : "category-chip"}
              onClick={() => setCategory("All")}
              aria-pressed={category === "All"}
            >
              All
            </button>
            {commandCategories.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "category-chip selected" : "category-chip"}
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="command-results-heading">
            <span>{filteredCommands.length} {filteredCommands.length === 1 ? "command" : "commands"}</span>
            <span>Use the format supported by each command.</span>
          </div>

          {filteredCommands.length ? (
            <div className="command-list">
              {filteredCommands.map((command) => (
                <article className="command-card" key={command.name}>
                  <div className="command-card-top">
                    <div className="command-title-wrap">
                      <h2>{command.slash ? "/" + command.name : "Nika " + command.name}</h2>
                      <div className="command-badges">
                        {command.slash && <span className="command-badge slash-badge">Slash</span>}
                        {command.prefix && <span className="command-badge prefix-badge">Nika prefix</span>}
                      </div>
                    </div>
                    <span className="command-category">{command.category}</span>
                  </div>

                  <p className="command-description">{command.description}</p>

                  <div className="command-details">
                    {command.slash && (
                      <div className="command-detail">
                        <span>SLASH USAGE</span>
                        <code>{command.slashUsage}</code>
                      </div>
                    )}
                    {command.prefix && (
                      <div className="command-detail">
                        <span>TEXT USAGE</span>
                        <code>{command.prefixUsage}</code>
                      </div>
                    )}
                    <div className="command-detail command-access">
                      <span>ACCESS</span>
                      <strong>{command.access}</strong>
                    </div>
                  </div>

                  {command.aliases.length > 0 && (
                    <div className="command-aliases">
                      <span>ALIASES</span>
                      {command.aliases.map((alias) => <code key={alias}>{alias}</code>)}
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="commands-empty">
              <Search size={22} />
              <h2>No commands found</h2>
              <p>Try another search term or clear one of the filters.</p>
              <button
                type="button"
                onClick={() => { setQuery(""); setCategory("All"); setMode("all"); }}
              >
                Clear filters
              </button>
            </div>
          )}
        </section>

        <aside className="commands-note">
          <strong>A quick note</strong>
          <p>
            Some commands need server permissions or a configured role. The
            options Discord shows when you run a slash command are the final
            reference for its required inputs.
          </p>
        </aside>
      </main>

      <footer className="commands-footer">
        <a href="/">NikaBot</a>
        <span>Made for communities, with care.</span>
        <a href="/#status">Service status <ArrowUpRight size={13} /></a>
      </footer>
    </div>
  );
}
