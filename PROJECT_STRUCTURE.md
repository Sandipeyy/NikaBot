# Project structure

Application code lives under `src/`. The repository root contains only the runtime entry points and project configuration/documentation.

```text
NikaBot/
├── .github/workflows/       # Continuous integration
├── assets/fonts/            # Bundled card-rendering fonts
├── data/                    # Tracked changelog data
├── docs/                    # Release checklist
├── scripts/                 # Tests and syntax checks
├── src/
│   ├── commands/slash/      # Slash command definitions
│   ├── core/                # Database, backups, security and monitoring
│   ├── dashboard/           # Website and dashboard
│   ├── features/             # Bot feature modules
│   └── utils/                # Shared helpers
├── boot.js                  # Startup validation and restore
├── index.js                 # Discord client entry point
├── package.json
├── .env.example
└── README.md
```

See [README.md](README.md) for setup, configuration, tests, and deployment notes.
