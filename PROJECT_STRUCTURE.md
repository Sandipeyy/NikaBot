# NikaBot project structure

```text
NikaBot/
├── index.js                 # Discord client entry point
├── boot.js                  # Preflight + backup recovery bootstrap
├── package.json
├── .env.example             # Safe environment-variable template
├── .gitignore
├── README.md
├── PROJECT_STRUCTURE.md
├── assets/
│   └── fonts/
├── data/                    # Runtime/static JSON data
├── src/
│   ├── commands/slash/       # Slash-command definitions
│   ├── core/                 # Database, backup, security, jobs, runtime
│   ├── dashboard/            # Dashboard, routes, pages and presentation
│   ├── features/             # Bot feature modules
│   │   ├── community/
│   │   ├── economy/
│   │   ├── fun/
│   │   ├── moderation/
│   │   └── music/
│   └── utils/                # Shared helpers and renderers
└── .github/workflows/
```

## Development

- Install dependencies with `npm install`.
- Start locally with `npm start` (runs `boot.js`, then `index.js`).
- Copy `.env.example` to `.env` locally and fill in your own values.
- On Render, set the same variables in the service Environment settings; do not commit `.env`.
- Persistent SQLite storage should point `DATABASE_PATH` to a mounted Render disk.

All application modules live under `src/`; only the two startup entry points and project-level files remain at the repository root.
