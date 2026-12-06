export type CommandCategory = "Community" | "Fun" | "Information" | "Leveling" | "Moderation" | "Music" | "Protection" | "Server setup" | "Utility";

export interface BotCommand {
  name: string;
  description: string;
  category: CommandCategory;
  slash: boolean;
  prefix: boolean;
  aliases: string[];
  access: string;
  slashUsage: string;
  prefixUsage: string;
}

export const commandCategories: CommandCategory[] = ["Music", "Moderation", "Protection", "Community", "Server setup", "Leveling", "Utility", "Information", "Fun"];

export const commands: BotCommand[] = [
  {
    "name": "afk",
    "description": "Set an AFK status until you speak again.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/afk [options]",
    "prefixUsage": "Nika afk [arguments]"
  },
  {
    "name": "announce",
    "description": "Post an announcement in a server channel.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/announce [options]",
    "prefixUsage": "Nika announce [arguments]"
  },
  {
    "name": "idea",
    "description": "Share an idea with this server.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [
      "suggestion"
    ],
    "access": "Everyone",
    "slashUsage": "/idea [options]",
    "prefixUsage": "Nika idea [arguments]"
  },
  {
    "name": "inviteinfo",
    "description": "Show invite usage for this server.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/inviteinfo [options]",
    "prefixUsage": "Nika inviteinfo [arguments]"
  },
  {
    "name": "remind",
    "description": "Set a personal reminder.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [
      "reminder"
    ],
    "access": "Everyone",
    "slashUsage": "/remind",
    "prefixUsage": "Nika remind <time> <message>"
  },
  {
    "name": "reminder_cancel",
    "description": "Cancel one of your reminders.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/reminder_cancel [options]",
    "prefixUsage": "Nika reminder_cancel [arguments]"
  },
  {
    "name": "reminder_edit",
    "description": "Change one of your reminders.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/reminder_edit [options]",
    "prefixUsage": "Nika reminder_edit [arguments]"
  },
  {
    "name": "reminders",
    "description": "List or cancel your reminders.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/reminders [options]",
    "prefixUsage": "Nika reminders [arguments]"
  },
  {
    "name": "starboard",
    "description": "Configure the server starboard channel and reaction threshold.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/starboard channel: <channel> threshold: <number>",
    "prefixUsage": "Nika starboard <channel> <threshold>"
  },
  {
    "name": "suggestion",
    "description": "Submit a suggestion to your server.",
    "category": "Community",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/suggestion [options]",
    "prefixUsage": "Nika suggestion [arguments]"
  },
  {
    "name": "8ball",
    "description": "Ask the magic 8-ball a question.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [
      "eightball"
    ],
    "access": "Everyone",
    "slashUsage": "/8ball question: <question>",
    "prefixUsage": "Nika 8ball <question>"
  },
  {
    "name": "coinflip",
    "description": "Flip a coin.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [
      "coin"
    ],
    "access": "Everyone",
    "slashUsage": "/coinflip [options]",
    "prefixUsage": "Nika coinflip [arguments]"
  },
  {
    "name": "dice",
    "description": "Roll up to 10 dice with up to 100 sides.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [
      "roll"
    ],
    "access": "Everyone",
    "slashUsage": "/dice [count] [sides]",
    "prefixUsage": "Nika dice [count] [sides]"
  },
  {
    "name": "guess",
    "description": "Start a number game or submit your guess (1–100).",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/guess [options]",
    "prefixUsage": "Nika guess [arguments]"
  },
  {
    "name": "how",
    "description": "Get a completely unserious percentage answer.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/how [options]",
    "prefixUsage": "Nika how [arguments]"
  },
  {
    "name": "joke",
    "description": "Get a random developer-friendly joke.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/joke [options]",
    "prefixUsage": "Nika joke [arguments]"
  },
  {
    "name": "rps",
    "description": "Play Rock, Paper, Scissors against Nika.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/rps [options]",
    "prefixUsage": "Nika rps [arguments]"
  },
  {
    "name": "trivia",
    "description": "Answer a multiple-choice trivia question.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/trivia [options]",
    "prefixUsage": "Nika trivia [arguments]"
  },
  {
    "name": "wouldyourather",
    "description": "Get a random would-you-rather dilemma.",
    "category": "Fun",
    "slash": true,
    "prefix": true,
    "aliases": [
      "wyr"
    ],
    "access": "Everyone",
    "slashUsage": "/wouldyourather [options]",
    "prefixUsage": "Nika wouldyourather [arguments]"
  },
  {
    "name": "info animalfact",
    "description": "Get a random animal fact.",
    "category": "Information",
    "slash": true,
    "prefix": false,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/info animalfact [options]",
    "prefixUsage": ""
  },
  {
    "name": "info channelinfo",
    "description": "Show details about a server channel.",
    "category": "Information",
    "slash": true,
    "prefix": false,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/info channelinfo [options]",
    "prefixUsage": ""
  },
  {
    "name": "info emojiinfo",
    "description": "Find a custom server emoji and show its details.",
    "category": "Information",
    "slash": true,
    "prefix": false,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/info emojiinfo [options]",
    "prefixUsage": ""
  },
  {
    "name": "info profile",
    "description": "View a member's profile and server level.",
    "category": "Information",
    "slash": true,
    "prefix": false,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/info profile [options]",
    "prefixUsage": ""
  },
  {
    "name": "info rolelist",
    "description": "List this server's roles from highest to lowest.",
    "category": "Information",
    "slash": true,
    "prefix": false,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/info rolelist [options]",
    "prefixUsage": ""
  },
  {
    "name": "info wiki",
    "description": "Search Wikipedia and show a short article summary.",
    "category": "Information",
    "slash": true,
    "prefix": false,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/info wiki [options]",
    "prefixUsage": ""
  },
  {
    "name": "leaderboard",
    "description": "Show this server's top 10 members by XP.",
    "category": "Leveling",
    "slash": true,
    "prefix": true,
    "aliases": [
      "lb",
      "top"
    ],
    "access": "Everyone",
    "slashUsage": "/leaderboard",
    "prefixUsage": "Nika leaderboard"
  },
  {
    "name": "levelling",
    "description": "Enable or disable XP and configure level-up announcements.",
    "category": "Leveling",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/levelling [options]",
    "prefixUsage": "Nika levelling [arguments]"
  },
  {
    "name": "levelreward",
    "description": "Set the role awarded when a member reaches a level.",
    "category": "Leveling",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/levelreward [options]",
    "prefixUsage": "Nika levelreward [arguments]"
  },
  {
    "name": "levelreward_remove",
    "description": "Remove a configured level role reward.",
    "category": "Leveling",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/levelreward_remove [options]",
    "prefixUsage": "Nika levelreward_remove [arguments]"
  },
  {
    "name": "rank",
    "description": "View your or another member's server level.",
    "category": "Leveling",
    "slash": true,
    "prefix": true,
    "aliases": [
      "level"
    ],
    "access": "Everyone",
    "slashUsage": "/rank [member]",
    "prefixUsage": "Nika rank [member]"
  },
  {
    "name": "ban",
    "description": "Ban a member from this server.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/ban member: <member> reason: <reason>",
    "prefixUsage": "Nika ban <member> <reason>"
  },
  {
    "name": "clearwarns",
    "description": "Clear all recorded warnings for a member.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/clearwarns [options]",
    "prefixUsage": "Nika clearwarns [arguments]"
  },
  {
    "name": "kick",
    "description": "Remove a member from this server.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/kick member: <member>",
    "prefixUsage": "Nika kick <member>"
  },
  {
    "name": "lock",
    "description": "Prevent @everyone from sending messages here.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/lock [options]",
    "prefixUsage": "Nika lock [arguments]"
  },
  {
    "name": "modlogs",
    "description": "View recent moderation actions in this server.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/modlogs [options]",
    "prefixUsage": "Nika modlogs [arguments]"
  },
  {
    "name": "nick",
    "description": "Change a member's server nickname.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/nick [options]",
    "prefixUsage": "Nika nick [arguments]"
  },
  {
    "name": "purge",
    "description": "Delete recent messages in this channel (1–100).",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/purge amount: <1–100>",
    "prefixUsage": "Nika purge <amount>"
  },
  {
    "name": "role_add",
    "description": "Give a manageable role to a member.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/role_add [options]",
    "prefixUsage": "Nika role_add [arguments]"
  },
  {
    "name": "role_remove",
    "description": "Remove a manageable role from a member.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/role_remove [options]",
    "prefixUsage": "Nika role_remove [arguments]"
  },
  {
    "name": "slowmode",
    "description": "Set this channel's slowmode (0–21600 seconds).",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/slowmode [options]",
    "prefixUsage": "Nika slowmode [arguments]"
  },
  {
    "name": "timeout",
    "description": "Temporarily prevent a member from chatting.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/timeout member: <member> duration: <time>",
    "prefixUsage": "Nika timeout <member> <duration>"
  },
  {
    "name": "unban",
    "description": "Unban a user by their Discord ID.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/unban [options]",
    "prefixUsage": "Nika unban [arguments]"
  },
  {
    "name": "unlock",
    "description": "Restore the previous @everyone send permission.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/unlock [options]",
    "prefixUsage": "Nika unlock [arguments]"
  },
  {
    "name": "untimeout",
    "description": "Remove a member's timeout.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/untimeout [options]",
    "prefixUsage": "Nika untimeout [arguments]"
  },
  {
    "name": "warn",
    "description": "Issue a recorded warning to a member.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/warn [options]",
    "prefixUsage": "Nika warn [arguments]"
  },
  {
    "name": "warnings",
    "description": "View a member's recorded warnings.",
    "category": "Moderation",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/warnings [options]",
    "prefixUsage": "Nika warnings [arguments]"
  },
  {
    "name": "clear",
    "description": "Clear all upcoming tracks without stopping the current song.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/clear [options]",
    "prefixUsage": "Nika clear [arguments]"
  },
  {
    "name": "defaultsource",
    "description": "Choose the preferred service for music searches.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "DJ or server staff",
    "slashUsage": "/defaultsource [options]",
    "prefixUsage": "Nika defaultsource [arguments]"
  },
  {
    "name": "djrole",
    "description": "Set or clear the server's DJ role.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "DJ or server staff",
    "slashUsage": "/djrole [options]",
    "prefixUsage": "Nika djrole [arguments]"
  },
  {
    "name": "history",
    "description": "Show recently played tracks in this server.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/history [options]",
    "prefixUsage": "Nika history [arguments]"
  },
  {
    "name": "idletimeout",
    "description": "Set how long the bot waits before leaving an idle voice channel.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "DJ or server staff",
    "slashUsage": "/idletimeout [options]",
    "prefixUsage": "Nika idletimeout [arguments]"
  },
  {
    "name": "insert",
    "description": "Add a song to the front of the queue.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/insert [options]",
    "prefixUsage": "Nika insert [arguments]"
  },
  {
    "name": "loop",
    "description": "Set the playback repeat mode.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/loop mode: <off, track or queue>",
    "prefixUsage": "Nika loop <mode>"
  },
  {
    "name": "move",
    "description": "Move a queued track to another position.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/move",
    "prefixUsage": "Nika move <current position> <new position>"
  },
  {
    "name": "nowplaying",
    "description": "Show the song currently playing.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "np",
      "current"
    ],
    "access": "Everyone",
    "slashUsage": "/nowplaying [options]",
    "prefixUsage": "Nika nowplaying [arguments]"
  },
  {
    "name": "pause",
    "description": "Pause the current song.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/pause [options]",
    "prefixUsage": "Nika pause [arguments]"
  },
  {
    "name": "play",
    "description": "Play a track or stream from a supported music service.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "p"
    ],
    "access": "Everyone",
    "slashUsage": "/play query: <song or artist>",
    "prefixUsage": "Nika play <song or artist>"
  },
  {
    "name": "player",
    "description": "Open the interactive music player.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/player [options]",
    "prefixUsage": "Nika player [arguments]"
  },
  {
    "name": "playlist_add",
    "description": "Save a track from the configured music service to a personal playlist.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlist_add name: <playlist> query: <track>",
    "prefixUsage": "Nika playlist_add <playlist> <track>"
  },
  {
    "name": "playlist_create",
    "description": "Create a personal playlist.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlist_create name: <name>",
    "prefixUsage": "Nika playlist_create <name>"
  },
  {
    "name": "playlist_delete",
    "description": "Delete one of your playlists.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlist_delete [options]",
    "prefixUsage": "Nika playlist_delete [arguments]"
  },
  {
    "name": "playlist_play",
    "description": "Load a saved playlist into the music queue.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlist_play [options]",
    "prefixUsage": "Nika playlist_play [arguments]"
  },
  {
    "name": "playlist_remove",
    "description": "Remove a track from your playlist.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlist_remove [options]",
    "prefixUsage": "Nika playlist_remove [arguments]"
  },
  {
    "name": "playlist_view",
    "description": "View tracks in one of your playlists.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlist_view [options]",
    "prefixUsage": "Nika playlist_view [arguments]"
  },
  {
    "name": "playlists",
    "description": "List your saved playlists.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/playlists [options]",
    "prefixUsage": "Nika playlists [arguments]"
  },
  {
    "name": "queue",
    "description": "Show the current song and upcoming queue.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "q"
    ],
    "access": "Everyone",
    "slashUsage": "/queue [options]",
    "prefixUsage": "Nika queue [arguments]"
  },
  {
    "name": "radio",
    "description": "Play a public internet radio or direct audio stream URL.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/radio [options]",
    "prefixUsage": "Nika radio [arguments]"
  },
  {
    "name": "remove",
    "description": "Remove a track from the upcoming queue.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/remove position: <number>",
    "prefixUsage": "Nika remove <position>"
  },
  {
    "name": "resume",
    "description": "Resume the paused song.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "unpause"
    ],
    "access": "Everyone",
    "slashUsage": "/resume [options]",
    "prefixUsage": "Nika resume [arguments]"
  },
  {
    "name": "search",
    "description": "Find a track by title, artist or keywords.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/search query: <song or artist>",
    "prefixUsage": "Nika search <song or artist>"
  },
  {
    "name": "session",
    "description": "View the saved playback session for this server.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/session [options]",
    "prefixUsage": "Nika session [arguments]"
  },
  {
    "name": "session_restore",
    "description": "Restore the saved playback session.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/session_restore [options]",
    "prefixUsage": "Nika session_restore [arguments]"
  },
  {
    "name": "setdefaultvolume",
    "description": "Set the volume used when a new voice session starts.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "DJ or server staff",
    "slashUsage": "/setdefaultvolume [options]",
    "prefixUsage": "Nika setdefaultvolume [arguments]"
  },
  {
    "name": "settings",
    "description": "Show this server's music configuration.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "DJ or server staff",
    "slashUsage": "/settings [options]",
    "prefixUsage": "Nika settings [arguments]"
  },
  {
    "name": "shuffle",
    "description": "Shuffle the upcoming queue.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/shuffle [options]",
    "prefixUsage": "Nika shuffle [arguments]"
  },
  {
    "name": "skip",
    "description": "Skip the current song.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "next"
    ],
    "access": "Everyone",
    "slashUsage": "/skip [options]",
    "prefixUsage": "Nika skip [arguments]"
  },
  {
    "name": "skipto",
    "description": "Skip to a specific position in the queue.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/skipto position: <number>",
    "prefixUsage": "Nika skipto <position>"
  },
  {
    "name": "stop",
    "description": "Stop playback, clear the queue and leave voice.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "leave",
      "disconnect"
    ],
    "access": "Everyone",
    "slashUsage": "/stop [options]",
    "prefixUsage": "Nika stop [arguments]"
  },
  {
    "name": "volume",
    "description": "Set playback volume from 0 to 1000 percent.",
    "category": "Music",
    "slash": true,
    "prefix": true,
    "aliases": [
      "vol"
    ],
    "access": "Everyone",
    "slashUsage": "/volume level: <0–1000>",
    "prefixUsage": "Nika volume <level>"
  },
  {
    "name": "auditlog",
    "description": "Configure server event logs and review recent activity.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika auditlog [arguments]"
  },
  {
    "name": "auditlog disable",
    "description": "Turn off server event logging.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika auditlog disable [arguments]"
  },
  {
    "name": "auditlog setup",
    "description": "Choose where server event logs should be posted.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika auditlog setup [arguments]"
  },
  {
    "name": "auditlog status",
    "description": "Review the current server event log configuration.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika auditlog status [arguments]"
  },
  {
    "name": "auditlog toggle",
    "description": "Enable or disable an event category in the server log.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika auditlog toggle [arguments]"
  },
  {
    "name": "automod",
    "description": "Configure message filters and server safety controls.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod [arguments]"
  },
  {
    "name": "automod allowdomain",
    "description": "Manage domains allowed by the link filter.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod allowdomain [arguments]"
  },
  {
    "name": "automod disable",
    "description": "Turn off automatic message filtering.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod disable [arguments]"
  },
  {
    "name": "automod exempt",
    "description": "Add or remove an exempt role or channel.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod exempt [arguments]"
  },
  {
    "name": "automod setup",
    "description": "Choose where moderation filter alerts should be posted.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod setup [arguments]"
  },
  {
    "name": "automod status",
    "description": "Review the current message filter configuration.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod status [arguments]"
  },
  {
    "name": "automod toggle",
    "description": "Enable or disable a message filter.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika automod toggle [arguments]"
  },
  {
    "name": "disable",
    "description": "Disable the selected protection feature or configuration.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika disable [arguments]"
  },
  {
    "name": "exempt",
    "description": "Manage an exemption so a selected role or channel is excluded from a protection rule.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika exempt [arguments]"
  },
  {
    "name": "honeypot",
    "description": "Configure the server’s honeypot protection.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika honeypot [arguments]"
  },
  {
    "name": "honeypot disable",
    "description": "Disable honeypot detection for this server.",
    "category": "Protection",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/honeypot disable [options]",
    "prefixUsage": "Nika honeypot disable [arguments]"
  },
  {
    "name": "honeypot exempt",
    "description": "Add or remove a role exempt from honeypot actions.",
    "category": "Protection",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/honeypot exempt [options]",
    "prefixUsage": "Nika honeypot exempt [arguments]"
  },
  {
    "name": "honeypot mode",
    "description": "Choose how honeypot detections are handled.",
    "category": "Protection",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/honeypot mode [options]",
    "prefixUsage": "Nika honeypot mode [arguments]"
  },
  {
    "name": "honeypot setup",
    "description": "Set a trap channel and moderation log channel.",
    "category": "Protection",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/honeypot setup [options]",
    "prefixUsage": "Nika honeypot setup [arguments]"
  },
  {
    "name": "honeypot status",
    "description": "Show this server's honeypot configuration.",
    "category": "Protection",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/honeypot status [options]",
    "prefixUsage": "Nika honeypot status [arguments]"
  },
  {
    "name": "honeypot timeout",
    "description": "Set timeout duration for timeout mode.",
    "category": "Protection",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/honeypot timeout [options]",
    "prefixUsage": "Nika honeypot timeout [arguments]"
  },
  {
    "name": "mode",
    "description": "Choose the operating mode for the related protection feature.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika mode [arguments]"
  },
  {
    "name": "setup",
    "description": "Open the setup flow for the related protection feature.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika setup [arguments]"
  },
  {
    "name": "status",
    "description": "Show the current configuration and state of the related protection feature.",
    "category": "Protection",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika status [arguments]"
  },
  {
    "name": "autorole",
    "description": "Set or disable the role given to new members.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/autorole [options]",
    "prefixUsage": "Nika autorole [arguments]"
  },
  {
    "name": "goodbye",
    "description": "Configure or disable the server goodbye message.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/goodbye [channel] [message]",
    "prefixUsage": "Nika goodbye [channel]"
  },
  {
    "name": "goodbye_test",
    "description": "Preview this server's goodbye message and image.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/goodbye_test [options]",
    "prefixUsage": "Nika goodbye_test [arguments]"
  },
  {
    "name": "goodbyeimage",
    "description": "Set or clear the goodbye image.",
    "category": "Server setup",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika goodbyeimage [arguments]"
  },
  {
    "name": "goodbyestyle",
    "description": "Customise the appearance of goodbye messages.",
    "category": "Server setup",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika goodbyestyle [arguments]"
  },
  {
    "name": "goodbyetest",
    "description": "Preview the current goodbye message.",
    "category": "Server setup",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika goodbyetest [arguments]"
  },
  {
    "name": "serverbackup",
    "description": "Export Nika's supported settings for this server.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/serverbackup",
    "prefixUsage": "Nika serverbackup"
  },
  {
    "name": "serverconfig",
    "description": "View Nika's settings for this server.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/serverconfig [options]",
    "prefixUsage": "Nika serverconfig [arguments]"
  },
  {
    "name": "setprefix",
    "description": "Set an additional text-command prefix for this server.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/setprefix prefix: <prefix>",
    "prefixUsage": "Nika setprefix <prefix>"
  },
  {
    "name": "verify_setup",
    "description": "Post a verification button and configure its role.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/verify_setup [options]",
    "prefixUsage": "Nika verify_setup [arguments]"
  },
  {
    "name": "welcome",
    "description": "Configure or disable the server welcome message.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/welcome [channel] [message]",
    "prefixUsage": "Nika welcome [channel]"
  },
  {
    "name": "welcome_test",
    "description": "Preview this server's welcome message and image.",
    "category": "Server setup",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "/welcome_test [options]",
    "prefixUsage": "Nika welcome_test [arguments]"
  },
  {
    "name": "welcomeimage",
    "description": "Set or clear the welcome image.",
    "category": "Server setup",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika welcomeimage [arguments]"
  },
  {
    "name": "welcomestyle",
    "description": "Customise the appearance of welcome messages.",
    "category": "Server setup",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika welcomestyle [arguments]"
  },
  {
    "name": "welcometest",
    "description": "Preview the current welcome message.",
    "category": "Server setup",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Server staff",
    "slashUsage": "",
    "prefixUsage": "Nika welcometest [arguments]"
  },
  {
    "name": "animalfact",
    "description": "Get a random animal fact.",
    "category": "Utility",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "",
    "prefixUsage": "Nika animalfact [arguments]"
  },
  {
    "name": "avatar",
    "description": "Show a user's profile picture.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "pfp"
    ],
    "access": "Everyone",
    "slashUsage": "/avatar [options]",
    "prefixUsage": "Nika avatar [arguments]"
  },
  {
    "name": "banner",
    "description": "Show a user's profile banner, if available.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/banner [options]",
    "prefixUsage": "Nika banner [arguments]"
  },
  {
    "name": "botinfo",
    "description": "Show information about Nika.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "bot"
    ],
    "access": "Everyone",
    "slashUsage": "/botinfo [options]",
    "prefixUsage": "Nika botinfo [arguments]"
  },
  {
    "name": "calculate",
    "description": "Calculate a basic arithmetic expression.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "calc"
    ],
    "access": "Everyone",
    "slashUsage": "/calculate expression: <expression>",
    "prefixUsage": "Nika calculate <expression>"
  },
  {
    "name": "channelinfo",
    "description": "Show details about a server channel.",
    "category": "Utility",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "",
    "prefixUsage": "Nika channelinfo [arguments]"
  },
  {
    "name": "embed",
    "description": "Post a custom embed in this channel.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/embed [options]",
    "prefixUsage": "Nika embed [arguments]"
  },
  {
    "name": "emojiinfo",
    "description": "Find a custom server emoji and view its details.",
    "category": "Utility",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "",
    "prefixUsage": "Nika emojiinfo [arguments]"
  },
  {
    "name": "help",
    "description": "Browse Nika's commands or view help for one command.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/help [command]",
    "prefixUsage": "Nika help [command]"
  },
  {
    "name": "membercount",
    "description": "Show this server's member count.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "members"
    ],
    "access": "Everyone",
    "slashUsage": "/membercount [options]",
    "prefixUsage": "Nika membercount [arguments]"
  },
  {
    "name": "permissions",
    "description": "Show a member's server permissions.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "perms"
    ],
    "access": "Everyone",
    "slashUsage": "/permissions [options]",
    "prefixUsage": "Nika permissions [arguments]"
  },
  {
    "name": "ping",
    "description": "Check Nika's response latency.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/ping [options]",
    "prefixUsage": "Nika ping [arguments]"
  },
  {
    "name": "poll",
    "description": "Create a simple reaction poll.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/poll question: <question> option_1: <option> option_2: <option>",
    "prefixUsage": "Nika poll <question> | <option 1> | <option 2>"
  },
  {
    "name": "profile",
    "description": "View a member profile and server level.",
    "category": "Utility",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "",
    "prefixUsage": "Nika profile [arguments]"
  },
  {
    "name": "roleinfo",
    "description": "Show details about a server role.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/roleinfo [options]",
    "prefixUsage": "Nika roleinfo [arguments]"
  },
  {
    "name": "rolelist",
    "description": "List the roles in this server.",
    "category": "Utility",
    "slash": false,
    "prefix": true,
    "aliases": [
      "roles"
    ],
    "access": "Everyone",
    "slashUsage": "",
    "prefixUsage": "Nika rolelist [arguments]"
  },
  {
    "name": "serverinfo",
    "description": "Show details about this server.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "server"
    ],
    "access": "Everyone",
    "slashUsage": "/serverinfo [options]",
    "prefixUsage": "Nika serverinfo [arguments]"
  },
  {
    "name": "uptime",
    "description": "See how long Nika has been online.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "/uptime [options]",
    "prefixUsage": "Nika uptime [arguments]"
  },
  {
    "name": "userinfo",
    "description": "Show information about a server member.",
    "category": "Utility",
    "slash": true,
    "prefix": true,
    "aliases": [
      "whois"
    ],
    "access": "Everyone",
    "slashUsage": "/userinfo [options]",
    "prefixUsage": "Nika userinfo [arguments]"
  },
  {
    "name": "wiki",
    "description": "Look up a topic or article.",
    "category": "Utility",
    "slash": false,
    "prefix": true,
    "aliases": [],
    "access": "Everyone",
    "slashUsage": "",
    "prefixUsage": "Nika wiki [arguments]"
  }
];
