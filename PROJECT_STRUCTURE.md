# NikaBot project structure

```text
NikaBot/
├── index.js                    # Discord client entry point
├── boot.js                     # Preflight and backup recovery bootstrap
├── package.json
├── .env.example                # Safe environment-variable template
├── .gitignore
├── README.md
├── PROJECT_STRUCTURE.md
├── assets/
│   └── fonts/                  # Bundled card-rendering fonts
├── data/                       # Tracked/static data
├── scripts/
│   └── check-architecture.js   # Root layout and local-import validation
├── test/
│   └── security.test.js        # Security and backup compatibility tests
└── src/
    ├── commands/slash/          # Slash-command definitions
    ├── core/                   # Database, backup, security, jobs and runtime
    ├── dashboard/              # Dashboard routes, pages and presentation
    ├── features/               # Bot feature modules
    │   ├── community/
    │   ├── economy/
    │   ├── fun/
    │   ├── moderation/
    │   └── music/
    └── utils/                  # Shared helpers and renderers
```

## Development

- Install dependencies with `npm install`.
- Start locally with `npm start` (runs `boot.js`, then `index.js`).
- Copy `.env.example` to `.env` locally and fill in your own values.
- On Render, set the same variables in the service Environment settings; do not commit `.env`.
- Persistent SQLite storage should point `DATABASE_PATH` to a mounted Render disk.
- Run `npm test` for automated tests.
- Run `npm run check:architecture` to verify the source layout and local imports.

All application modules live under `src/`. Only `index.js` and `boot.js` remain as root-level JavaScript entry points. New features should be added under the matching `src/features/` category, with shared infrastructure under `src/core/` or `src/utils/`.
