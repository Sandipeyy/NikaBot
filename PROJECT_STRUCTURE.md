# NikaBot V2 project structure

NikaBot/
  src/
    index.js
    core/             Configuration, client, startup and shutdown
    handlers/         Command, event, interaction and message routing
    commands/         General, moderation, community and economy commands
    events/           Discord event modules
    services/         Reusable feature logic, including stats, welcome, AutoMod and progression
    database/
      migrations/     Versioned SQLite schema migrations
      repositories/   Centralized database access, roles and verification
  scripts/            Repository checks and maintenance scripts
  test/               Automated tests
  data/               Runtime database; never committed
  .github/workflows/  Continuous integration
  .env.example
  package.json
  README.md

## Architecture rules

1. Commands contain Discord-facing behavior; reusable business logic belongs in services.
2. Database access is centralized in repositories. Feature modules must not open their own SQLite connections.
3. Database schema changes are versioned migrations and must never silently reset existing data.
4. Every command is an independent module and is loaded automatically.
5. Event modules are independent and are registered by the event loader.
6. Slash and prefix invocations call the same command implementation.
7. Dashboard work begins only after the bot core is stable.
