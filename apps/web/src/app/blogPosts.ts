export type BlogTopic = "Engineering" | "Guides" | "Community";
export type BlogSection = { heading?: string; paragraphs?: string[]; bullets?: string[]; note?: string };
export type BlogPost = {
  slug: string; topic: BlogTopic; title: string; summary: string; date: string;
  readTime: string; author: string; featured?: boolean; sections: BlogSection[];
};

export const topics: Array<"All" | BlogTopic> = ["All", "Engineering", "Guides", "Community"];

export const posts: BlogPost[] = [
  {
    slug: "how-nikabot-is-put-together",
    topic: "Engineering",
    title: "A website, an API, and a bot: how NikaBot is put together",
    summary: "NikaBot looks like one product, but a few separate services do the work behind the scenes. Here's how they fit together.",
    date: "7 Dec 2026", readTime: "5 min read", author: "Sandipeyy", featured: true,
    sections: [
      { paragraphs: [
        "When you open nika.is-a.bot, browse commands, check the status page or sign in to the dashboard, it feels like one website. It isn't one big application doing everything. NikaBot is split into a public website, an API and a private Discord bot, each with a job of its own.",
        "That separation is useful for a practical reason: the website can stay public without exposing the credentials or internal controls the bot needs to operate."
      ]},
      { heading: "The website is the part you see", paragraphs: [
        "The frontend is built with React 18, TypeScript and Vite, and the existing website is hosted as a Render Web Service. It serves the public pages, command reference and dashboard interface.",
        "The browser does not talk directly to the bot's private runtime. It asks the API for the information or action it needs."
      ]},
      { heading: "Cloudflare handles the API layer", paragraphs: [
        "A Cloudflare Worker sits between the website and the private bot service. It handles Discord sign-in, dashboard sessions, permission checks, public status responses and requests to save supported server settings.",
        "Cloudflare D1 stores OAuth state and dashboard session records. The Discord access token is encrypted before it is stored. Cloudflare KV holds the latest authenticated bot heartbeat, so the status page can tell whether the bot has reported recently."
      ]},
      { heading: "The bot stays separate", paragraphs: [
        "The Discord bot runs as its own private Render service. It is responsible for Discord events, commands and bot-side behaviour. When the website needs to change a supported server setting, the Worker makes an authenticated server-to-server request rather than exposing the bot service to the browser.",
        "The bot also sends an authenticated heartbeat to the Worker. That is how the public status page gets its latest bot signal."
      ]},
      { heading: "Why keep the pieces separate?", bullets: [
        "The public website never needs private bot credentials.",
        "The API can check a Discord user's current server permissions before allowing a settings change.",
        "The bot can keep handling Discord events while someone is simply browsing the website.",
        "Each service can be deployed and checked without pretending it is the same process."
      ]},
      { paragraphs: [
        "There is no magic infrastructure trick here. It's a straightforward split between the interface, the trusted API and the bot itself. It gives NikaBot clearer boundaries and makes it easier to see which part needs attention when something goes wrong."
      ]}
    ]
  },
  {
    slug: "discord-sign-in-and-dashboard",
    topic: "Engineering",
    title: "What actually happens when you sign in to NikaBot",
    summary: "A look at Discord OAuth, server permissions and why dashboard settings are checked by the API instead of trusted from the browser.",
    date: "7 Dec 2026", readTime: "5 min read", author: "Sandipeyy",
    sections: [
      { paragraphs: ["The dashboard needs to know which Discord account is signed in and which servers that account can manage. It does not ask you to type a Discord password into NikaBot. Sign-in happens through Discord's OAuth2 flow."] },
      { heading: "Discord handles the sign-in", paragraphs: [
        "When you choose Discord sign-in, the website sends you to the Cloudflare Worker. The Worker creates a short-lived sign-in state and a PKCE verifier, then redirects you to Discord. NikaBot requests the identify and guilds scopes so it can identify your account and retrieve your server list.",
        "After Discord sends you back, the Worker validates the state, exchanges the authorization code and retrieves your Discord profile. The access token is encrypted before it is stored in D1."
      ]},
      { heading: "The browser gets a session, not a secret", paragraphs: [
        "The Worker creates a session and sends the browser a Secure, HttpOnly cookie. That lets the dashboard make authenticated requests without putting the Discord client secret, session secret or private bot token into frontend code.",
        "The session expires, and signing out removes the current session record. You can also revoke NikaBot's authorization from your Discord connected-app settings."
      ]},
      { heading: "Server permissions are checked again", paragraphs: [
        "A server appearing in your list does not automatically mean every setting can be changed. Before a server-specific request is forwarded, the Worker checks your current Discord server membership and permissions. The account must own the server or have Administrator or Manage Server permission.",
        "The Worker validates the request and then calls the private bot service using a server-to-server token. That token never goes to the browser."
      ]},
      { heading: "Why this matters", bullets: [
        "Changing a server ID in the browser does not grant access to that server.",
        "The API checks Discord permissions instead of trusting a button being visible.",
        "Private service credentials stay on the server side.",
        "The dashboard only exposes settings that the bot service actually supports."
      ]},
      { note: "Signing out removes the current NikaBot website session. It does not itself revoke Discord's OAuth authorization; you can do that separately in your Discord account settings." }
    ]
  },
  {
    slug: "how-live-status-works",
    topic: "Engineering",
    title: "How NikaBot knows whether the bot is online",
    summary: "The status page uses a real bot heartbeat. Here's what it can tell you today, and what it deliberately does not claim.",
    date: "7 Dec 2026", readTime: "4 min read", author: "Sandipeyy",
    sections: [
      { paragraphs: ["A green status badge is only useful if it means something. NikaBot's status page does not guess that the Discord bot is online just because the website API responds. It checks two separate signals: the API's health and the bot's latest authenticated heartbeat."] },
      { heading: "The bot sends a trusted heartbeat", paragraphs: [
        "The private bot service sends a request to the Cloudflare Worker with an authorization token and a small payload containing its operational state and the Discord server IDs it is currently in. The Worker verifies the token and validates the payload before storing it in Cloudflare KV.",
        "The stored record includes the time it was checked. The status endpoint treats a heartbeat older than three minutes as stale. If there is no valid recent heartbeat, the bot is shown as having no recent data rather than being marked operational."
      ]},
      { heading: "The API and bot are reported separately", paragraphs: [
        "The API can respond normally while the Discord bot is disconnected, so the status endpoint reports them as separate services. A successful API health check is not proof that the bot is connected to Discord.",
        "The website refreshes the status response automatically every 60 seconds while the page is open. You can also request a manual refresh."
      ]},
      { heading: "What the page does not show yet", paragraphs: [
        "The current setup stores the latest heartbeat, not a long-running history of every check. That means NikaBot does not currently have enough stored data to calculate historical uptime percentages, draw latency charts or publish an incident timeline."
      ], bullets: [
        "Live API health response.",
        "Latest authenticated bot heartbeat.",
        "A clear unknown state when the heartbeat is missing or stale.",
        "Automatic page refresh every 60 seconds."
      ]},
      { paragraphs: ["I'd rather show an honest 'no recent data' message than put a made-up uptime percentage on the page. Historical monitoring is a separate piece of work, and it should only appear once the system is actually collecting those records."] }
    ]
  },
  {
    slug: "what-you-can-manage-from-dashboard",
    topic: "Guides",
    title: "What you can manage from the NikaBot dashboard today",
    summary: "A practical guide to the server settings currently supported by the website, and where an in-server command is still needed.",
    date: "7 Dec 2026", readTime: "4 min read", author: "Sandipeyy",
    sections: [
      { paragraphs: ["The NikaBot dashboard is meant to make a few common server settings easier to reach. It is not a second Discord client, and it does not expose every command the bot has. The website only shows controls that the bot service can currently save and apply."] },
      { heading: "Sign in and choose a server", paragraphs: ["Sign in with Discord, then choose a server where your account has the required permissions and NikaBot is present. The API checks your current Discord permissions before it allows a server setting to be read or changed."] },
      { heading: "Settings currently supported", bullets: [
        "An additional text-command prefix for the server.",
        "Welcome message settings.",
        "Goodbye message settings.",
        "Automatic role assignment for new members.",
        "Verification channel and verification role configuration."
      ]},
      { heading: "Verification still has one in-server step", paragraphs: ["The dashboard can save the verification channel and role configuration. Posting the actual verification button or panel still uses the in-server /verify_setup command. Saving the settings on the website does not post the panel by itself."] },
      { heading: "If a setting is unavailable", paragraphs: ["First check that NikaBot is in the server and that your Discord account owns the server or has Administrator or Manage Server permission. If the setting still cannot be loaded, the private bot settings service may be unreachable or that setting may not be supported by the current bot service."] },
      { note: "The dashboard's controls reflect the current website and bot-service contract. A new control needs a matching bot-side implementation and API support; adding a frontend switch alone would not make it work." }
    ]
  }
];
