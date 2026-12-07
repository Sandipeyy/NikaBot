export type BlogTopic = "Engineering" | "Guides";
export type BlogSection = { heading?: string; paragraphs?: string[]; bullets?: string[]; links?: Array<{ label: string; url: string }>; note?: string };
export type BlogPost = {
  slug: string; topic: BlogTopic; title: string; summary: string; date: string;
  readTime: string; author: string; featured?: boolean; sections: BlogSection[];
};

export const topics: Array<"All" | BlogTopic> = ["All", "Engineering", "Guides"];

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
  },
  {
    slug: "discord-account-hacked-recovery",
    topic: "Guides",
    title: "My Discord Account Got Hacked: How to Recover It and Lock It Down for Good",
    summary: "Lost access to your Discord account, or noticed messages and changes you did not make? Follow the official recovery steps, secure the email behind your account, and close the doors an attacker may have used.",
    date: "7 Dec 2026", readTime: "8 min read", author: "Sandipeyy",
    sections: [
      { paragraphs: [
        "Realising someone else may have control of your Discord account is stressful. They might send messages as you, change account details, join servers, or try to scam your friends. The important thing is to act carefully and use Discord's official recovery routes. Nobody outside Discord Support can guarantee that an account will be restored.",
        "This guide is for people dealing with a compromised account. It is not a way to bypass Discord's security checks, and you should never give your password, authentication codes, backup codes or account token to someone offering to recover the account."
      ]},
      { heading: "1. Secure the email account first", paragraphs: [
        "Your email account is often the key to recovering Discord. If you can still access the inbox connected to Discord, change that email account's password to a new, unique one and enable its strongest available multi-factor authentication. Review its recovery email addresses, phone numbers, active sessions and forwarding rules. Remove anything you do not recognise.",
        "If the attacker also controls your email, recover and secure that mailbox with its provider before relying on Discord password-reset emails. Do not use a device you suspect is infected to change important passwords."
      ]},
      { heading: "2. Check whether Discord can undo an email change", paragraphs: [
        "Search the original email inbox, including spam and trash, for a message from Discord saying your email address was changed. If you find the legitimate email-change notification, use its Start Account Recovery link as soon as possible. Discord says this recovery link is valid for 48 hours.",
        "The recovery flow can revert the email address, require a new password and log the account out of other sessions. Read the page carefully before confirming. If the link has expired or the message is missing, move to Discord's hacked-account support form instead."
      ], links: [
        { label: "Discord: I Got My Discord Email Changed and I Want to Undo It", url: "https://support.discord.com/hc/en-us/articles/27299669812375-My-Discord-Email-was-Changed-and-I-Want-to-Undo-It" }
      ]},
      { heading: "3. Use Discord's official hacked-account form", paragraphs: [
        "If you cannot sign in, the email was changed and you cannot use the recovery link, or you still suspect unauthorised access, submit a report through Discord's hacked-account form. Use the email address that was originally associated with the account when the form asks for it, and provide accurate details.",
        "Only use Discord's official support website. Discord staff will not contact you directly through the Discord app to provide support, and anyone asking you to pay them, share a token, or hand over a login code is not a legitimate recovery agent. Support may need time to review the report; sending repeated tickets does not guarantee a faster result."
      ], links: [
        { label: "Open Discord's hacked-account support form", url: "https://dis.gd/hackedaccount" },
        { label: "Discord: My Account Was Hacked or Compromised", url: "https://support.discord.com/hc/en-us/articles/24160905919511-My-Discord-Account-was-Hacked-or-Compromised" }
      ]},
      { heading: "4. If you can still log in, change your password", paragraphs: [
        "If you still have access, change your Discord password immediately to a long, unique password that you have never used on another website. If that password was reused elsewhere, change it on those services too. A password manager can help you create and store a different password for every account.",
        "If you cannot sign in but still control the account's email, use the Forgot your password? option on Discord's official login page. Discord Support cannot manually reset your password for you."
      ], links: [
        { label: "Discord password reset instructions", url: "https://support.discord.com/hc/en-us/articles/218410947-How-to-Reset-or-Change-Your-Forgotten-Password-on-Discord" }
      ]},
      { heading: "5. Remove access you do not recognise", paragraphs: [
        "After regaining access, open User Settings and review Authorized Apps. Deauthorize applications you do not recognise or no longer use. Check your account details, connected accounts, devices and any recent security notifications for changes you did not make.",
        "Also review your servers and direct messages. Warn friends and server moderators if the compromised account sent suspicious links, files, payment requests or fake giveaways. Ask them not to open links or files sent during the compromise."
      ]},
      { heading: "6. Turn on multi-factor authentication and save backup codes", paragraphs: [
        "Enable multi-factor authentication (MFA) again after recovery. Prefer a passkey or security key where available, or use an authenticator app. Save the backup codes somewhere private and secure, such as a password manager. Do not store them in a public channel, shared document or screenshot folder that other people can access.",
        "Discord notes that its support team cannot remove MFA or issue replacement backup codes if you lose access to your configured methods. Keep your recovery options safe before you need them."
      ], links: [
        { label: "Discord MFA setup and backup-code guidance", url: "https://support.discord.com/hc/en-us/articles/219576828-Setting-up-Multi-Factor-Authentication" },
        { label: "Discord MFA recovery guidance", url: "https://support.discord.com/hc/en-us/articles/115001221072-How-to-Recover-Your-Discord-Account-When-Locked-Out-of-Multi-Factor-Authentication-MFA" }
      ]},
      { heading: "7. Check the device that may have caused the compromise", paragraphs: [
        "Think about what happened just before you lost access. Did you download an unexpected file, run a game or script from someone you do not know, scan a QR code, install an unofficial client, or enter your login details on a page opened from a message?",
        "Remove suspicious downloads and browser extensions, update your operating system and browser, and run a reputable security scan. If you believe the device is still compromised, use a separate trusted device to secure your email and Discord accounts. Do not download a random 'Discord token cleaner' or recovery tool; those can make the situation worse."
      ]},
      { heading: "8. Protect your account from the next attempt", bullets: [
        "Use a unique password for Discord and for the email account connected to it.",
        "Enable MFA and keep backup codes private and recoverable.",
        "Never scan login QR codes or approve sign-in prompts you did not initiate.",
        "Treat unexpected Nitro offers, giveaways, job offers and game-test files as suspicious until verified independently.",
        "Never share passwords, MFA codes, backup codes or account tokens with anyone.",
        "Review Authorized Apps occasionally and remove access you no longer need."
      ]},
      { heading: "A quick recovery checklist", bullets: [
        "Secure the email account connected to Discord.",
        "Look for Discord's email-change recovery message and act within its 48-hour window if available.",
        "Submit the official hacked-account form if you cannot recover access yourself.",
        "Change your Discord password and remove unfamiliar Authorized Apps once you regain access.",
        "Enable MFA, save backup codes securely and check the device you used."
      ]},
      { note: "Recovery is handled by Discord, not NikaBot. We cannot access, unlock or restore Discord accounts. Use the official support links above, and never trust anyone who promises guaranteed recovery in exchange for money or credentials." }
    ]
  },
];
