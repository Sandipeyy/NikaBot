import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ArrowUpRight, Check, ChevronRight, LogOut, Save, Server, ShieldCheck } from "lucide-react";
import SiteLayout from "../components/SiteLayout";

type User = { id: string; username: string; globalName: string | null; avatar: string | null };
type Guild = { id: string; name: string; icon: string | null; owner: boolean; botPresent: boolean | null };
type MeResponse = { authenticated: boolean; user?: User };
type Channel = { id: string; name: string; type: "text" };
type Role = { id: string; name: string; managed: boolean; assignable: boolean };
type FeatureSettings = {
  automod: { log_channel_id: string | null; enabled_filters: string[] };
  auditlog: { log_channel_id: string | null; enabled_events: string[] };
  leveling: {
    enabled: boolean;
    announce_channel_id: string | null;
    image_url: string | null;
    message: string | null;
  };
};
type Settings = {
  prefix: string;
  features: FeatureSettings;
  welcome_channel_id: string | null;
  welcome_message: string | null;
  welcome_image_url: string | null;
  welcome_title: string | null;
  welcome_color: string;
  goodbye_channel_id: string | null;
  goodbye_message: string | null;
  goodbye_image_url: string | null;
  goodbye_title: string | null;
  goodbye_color: string;
  autorole_id: string | null;
  verify_channel_id: string | null;
  verify_role_id: string | null;
};
type SettingsResponse = { guild: { id: string; name: string }; settings: Settings; features: FeatureSettings; channels: Channel[]; roles: Role[] };

const emptySettings: Settings = {
  prefix: "!",
  features: {
    automod: { log_channel_id: null, enabled_filters: [] },
    auditlog: { log_channel_id: null, enabled_events: [] },
    leveling: { enabled: true, announce_channel_id: null, image_url: null, message: null },
  },
  welcome_channel_id: null,
  welcome_message: null,
  welcome_image_url: null,
  welcome_title: null,
  welcome_color: "#704898",
  goodbye_channel_id: null,
  goodbye_message: null,
  goodbye_image_url: null,
  goodbye_title: null,
  goodbye_color: "#704898",
  autorole_id: null,
  verify_channel_id: null,
  verify_role_id: null,
};

function avatarUrl(user: User): string | null {
  return user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=96` : null;
}

function guildIcon(guild: Guild): string | null {
  return guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=96` : null;
}

function SettingsField({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(emptySettings);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [notice, setNotice] = useState("");
  const configRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch("/api/me", { credentials: "include", cache: "no-store" });
        if (response.status === 401) {
          setUser(null);
          setLoading(false);
          return;
        }
        if (!response.ok) throw new Error("Could not verify your session.");
        const data = await response.json() as MeResponse;
        if (!data.authenticated || !data.user) {
          setUser(null);
          setLoading(false);
          return;
        }
        setUser(data.user);
        const guildResponse = await fetch("/api/guilds", { credentials: "include", cache: "no-store" });
        if (!guildResponse.ok) throw new Error("Could not load your servers.");
        const guildData = await guildResponse.json() as { guilds: Guild[] };
        setGuilds(guildData.guilds);
      } catch {
        setError("We couldn't load the dashboard. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const signIn = () => {
    window.location.assign("/auth/discord");
  };

  const signOut = async () => {
    await fetch("/api/logout", { method: "POST", credentials: "include" });
    setUser(null);
    setGuilds([]);
    setSelected(null);
    setSettings(emptySettings);
  };

  const selectGuild = async (guild: Guild) => {
    if (selected === guild.id) {
      setSelected(null);
      setSettingsError("");
      return;
    }
    setSelected(guild.id);
    setSettingsLoading(true);
    setSettingsError("");
    setNotice("");
    setSettings(emptySettings);
    setChannels([]);
    setRoles([]);
    if (window.matchMedia("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => configRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
    try {
      const response = await fetch(`/api/guilds/${guild.id}/settings`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await response.json() as SettingsResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "Couldn't load this server's settings.");
      setSettings({
        ...emptySettings,
        ...data.settings,
        features: {
          ...emptySettings.features,
          ...(data.features || {}),
          leveling: { ...emptySettings.features.leveling, ...(data.features?.leveling || {}) },
        },
        welcome_color: data.settings.welcome_color || "#704898",
        goodbye_color: data.settings.goodbye_color || "#704898",
      });
      setChannels(data.channels || []);
      setRoles(data.roles || []);
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : "Couldn't load this server's settings.");
    } finally {
      setSettingsLoading(false);
    }
  };

  const update = (key: keyof Settings, value: string) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setNotice("");
  };

  const updateFeature = (feature: keyof FeatureSettings, key: string, value: string | boolean | string[]) => {
    setSettings((current) => ({
      ...current,
      features: {
        ...current.features,
        [feature]: { ...current.features[feature], [key]: value },
      },
    }));
    setNotice("");
  };

  const updateFeatureList = (feature: "automod" | "auditlog", key: "enabled_filters" | "enabled_events", value: string, checked: boolean) => {
    const currentList = feature === "automod"
      ? settings.features.automod.enabled_filters
      : settings.features.auditlog.enabled_events;
    const next = checked
      ? [...currentList, value]
      : currentList.filter((item) => item !== value);
    updateFeature(feature, key, next);
  };

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    if (Boolean(settings.verify_channel_id) !== Boolean(settings.verify_role_id)) {
      setSettingsError("Choose both a verification channel and role, or disable both.");
      return;
    }
    setSaving(true);
    setSettingsError("");
    setNotice("");
    const payload = {
      ...settings,
      welcome_channel_id: settings.welcome_channel_id || null,
      welcome_message: settings.welcome_channel_id ? (settings.welcome_message?.trim() || "Welcome {user} to **{server}**!") : null,
      welcome_image_url: settings.welcome_image_url?.trim() || null,
      welcome_title: settings.welcome_title?.trim() || null,
      welcome_color: settings.welcome_color?.trim() || "#704898",
      goodbye_channel_id: settings.goodbye_channel_id || null,
      goodbye_message: settings.goodbye_channel_id ? (settings.goodbye_message?.trim() || "{user} has left **{server}**.") : null,
      goodbye_image_url: settings.goodbye_image_url?.trim() || null,
      goodbye_title: settings.goodbye_title?.trim() || null,
      goodbye_color: settings.goodbye_color?.trim() || "#704898",
      features: {
        ...settings.features,
        leveling: {
          ...settings.features.leveling,
          announce_channel_id: settings.features.leveling.announce_channel_id || null,
          image_url: settings.features.leveling.image_url?.trim() || null,
          message: settings.features.leveling.message?.trim() || null,
        },
      },
      autorole_id: settings.autorole_id || null,
      verify_channel_id: settings.verify_channel_id || null,
      verify_role_id: settings.verify_role_id || null,
    };
    try {
      const response = await fetch(`/api/guilds/${selected}/settings`, {
        method: "PUT",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json() as { saved?: boolean; settings?: Settings; features?: FeatureSettings; error?: string };
      if (!response.ok) throw new Error(data.error || "Settings couldn't be saved.");
      if (data.settings) setSettings({
        ...emptySettings,
        ...data.settings,
        features: {
          ...emptySettings.features,
          ...(data.features || settings.features),
          leveling: { ...emptySettings.features.leveling, ...((data.features || settings.features).leveling || {}) },
        },
        welcome_color: data.settings.welcome_color || "#704898",
        goodbye_color: data.settings.goodbye_color || "#704898",
      });
      setNotice("Your server settings have been saved.");
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : "Settings couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  const selectedGuild = guilds.find((guild) => guild.id === selected);
  const assignableRoles = roles.filter((role) => role.assignable);
  const channelOptions = channels.map((channel) => <option key={channel.id} value={channel.id}>#{channel.name}</option>);
  const roleOptions = assignableRoles.map((role) => <option key={role.id} value={role.id}>{role.name}</option>);

  if (loading || error || !user) {
    return (
      <SiteLayout title="Dashboard">
        <section className="dashboard-gate">
          {loading ? (
            <p className="notice" role="status">Loading your account…</p>
          ) : error ? (
            <div className="notice notice--error" role="alert">
              <p>{error}</p>
              <button className="btn btn--secondary" type="button" onClick={() => window.location.reload()}>Try again</button>
            </div>
          ) : (
            <div className="card dashboard-gate__card">
              <span className="icon-tile"><ShieldCheck size={22} aria-hidden="true" /></span>
              <h1>Sign in with Discord</h1>
              <p>Use your Discord account to see the servers you own or manage.</p>
              <button className="btn btn--primary" type="button" onClick={signIn}>
                Continue with Discord <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout title="Dashboard">
      <div className="dashboard">
        <aside className="card dashboard__sidebar" aria-label="Account and servers">
          <div className="account">
            <div className="account__user">
              {avatarUrl(user) ? <img src={avatarUrl(user)!} alt="" width={36} height={36} /> : <span className="account__initial">{(user.globalName || user.username).slice(0, 1).toUpperCase()}</span>}
              <div>
                <p>{user.globalName || user.username}</p>
                <small>@{user.username}</small>
              </div>
            </div>
            <button className="icon-button" type="button" onClick={() => void signOut()} aria-label="Sign out">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>

          <div className="servers">
            <h2 className="eyebrow">Your servers</h2>
            {guilds.length === 0 ? (
              <p className="servers__empty">No manageable servers were found on this account.</p>
            ) : (
              <ul>
                {guilds.map((guild) => {
                  const active = selected === guild.id;
                  return (
                    <li key={guild.id}>
                      <button
                        className={active ? "server is-active" : "server"}
                        type="button"
                        disabled={guild.botPresent === false}
                        aria-pressed={active}
                        onClick={() => void selectGuild(guild)}
                      >
                        <span className="server__icon">
                          {guildIcon(guild) ? <img src={guildIcon(guild)!} alt="" width={32} height={32} /> : <Server size={16} aria-hidden="true" />}
                        </span>
                        <span className="server__text">
                          <strong>{guild.name}</strong>
                          <small>{guild.botPresent === true
                            ? (guild.owner ? "Owner" : "Manager")
                            : guild.botPresent === false
                              ? "NikaBot not in this server"
                              : "Bot presence unconfirmed"}</small>
                        </span>
                        {guild.botPresent !== false && (active ? <Check size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />)}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <p className="dashboard__note">Settings are saved directly to the selected Discord server.</p>
        </aside>

        <section className="dashboard__main" ref={configRef} aria-labelledby="config-title">
          {!selected ? (
            <div className="card empty-state">
              <Server size={22} aria-hidden="true" />
              <h1 id="config-title">Choose a server</h1>
              <p>Select a server where NikaBot is added to view and change its settings.</p>
            </div>
          ) : (
            <>
              <div className="page-head">
                <div className="page-head__copy">
                  <span className="eyebrow">Server configuration</span>
                  <h1 id="config-title">{selectedGuild?.name || "Selected server"}</h1>
                </div>
                <span className={selectedGuild?.botPresent === true ? "badge badge--success" : "badge badge--neutral"}>
                  {selectedGuild?.botPresent === true ? "Bot connected" : "Presence unconfirmed"}
                </span>
              </div>

              {settingsLoading ? (
                <p className="notice" role="status">Loading server settings…</p>
              ) : settingsError && channels.length === 0 && roles.length === 0 ? (
                <p className="notice notice--error" role="alert">{settingsError}</p>
              ) : (
                <form className="settings" onSubmit={(event) => void saveSettings(event)}>
                  <section className="card settings__section">
                    <h2>General &amp; roles</h2>
                    <div className="settings__grid">
                      <SettingsField label="Text command prefix" hint="1–5 characters. Nika's built-in aliases remain available.">
                        <input value={settings.prefix} maxLength={5} onChange={(e) => update("prefix", e.target.value)} />
                      </SettingsField>
                      <SettingsField label="Automatic member role" hint="Assigned automatically when a new user joins.">
                        <select value={settings.autorole_id || ""} onChange={(e) => update("autorole_id", e.target.value)}>
                          <option value="">Disabled</option>{roleOptions}
                        </select>
                      </SettingsField>
                    </div>
                  </section>

                  <section className="card settings__section">
                    <h2>Welcome messages</h2>
                    <p>Enable welcome messages for new members and customize the embed.</p>
                    <label className="settings-check">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.welcome_channel_id)}
                        onChange={(e) => update("welcome_channel_id", e.target.checked ? (settings.welcome_channel_id || channels[0]?.id || "") : "")}
                      />
                      <span>Enable welcome messages</span>
                    </label>
                    <div className="settings__grid">
                      <SettingsField label="Channel" hint="Choose a channel to enable welcome messages; choose Disabled to turn them off.">
                        <select value={settings.welcome_channel_id || ""} onChange={(e) => update("welcome_channel_id", e.target.value)}>
                          <option value="">Disabled</option>{channelOptions}
                        </select>
                      </SettingsField>
                      <SettingsField label="Embed title"><input value={settings.welcome_title || ""} maxLength={256} onChange={(e) => update("welcome_title", e.target.value)} placeholder="Welcome to {server}" /></SettingsField>
                      <div className="settings__wide">
                        <SettingsField label="Message" hint="Available placeholders: {user}, {mention}, {server}, {count}, {avatar}, {created_at}, {joined_at}, {server_icon}.">
                          <textarea rows={3} maxLength={1000} value={settings.welcome_message || ""} onChange={(e) => update("welcome_message", e.target.value)} placeholder="Welcome {user} to **{server}**!" />
                        </SettingsField>
                      </div>
                      <SettingsField label="Embed color"><input value={settings.welcome_color} maxLength={7} onChange={(e) => update("welcome_color", e.target.value)} placeholder="#704898" /></SettingsField>
                      <SettingsField label="Image URL"><input type="url" value={settings.welcome_image_url || ""} onChange={(e) => update("welcome_image_url", e.target.value)} placeholder="https://…" /></SettingsField>
                    </div>
                  </section>

                  <section className="card settings__section">
                    <h2>Goodbye messages</h2>
                    <p>Enable goodbye messages when members leave and customize the embed.</p>
                    <label className="settings-check">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.goodbye_channel_id)}
                        onChange={(e) => update("goodbye_channel_id", e.target.checked ? (settings.goodbye_channel_id || channels[0]?.id || "") : "")}
                      />
                      <span>Enable goodbye messages</span>
                    </label>
                    <div className="settings__grid">
                      <SettingsField label="Channel" hint="Choose a channel to enable goodbye messages; choose Disabled to turn them off.">
                        <select value={settings.goodbye_channel_id || ""} onChange={(e) => update("goodbye_channel_id", e.target.value)}>
                          <option value="">Disabled</option>{channelOptions}
                        </select>
                      </SettingsField>
                      <SettingsField label="Embed title"><input value={settings.goodbye_title || ""} maxLength={256} onChange={(e) => update("goodbye_title", e.target.value)} placeholder="Goodbye from {server}" /></SettingsField>
                      <div className="settings__wide">
                        <SettingsField label="Message" hint="Uses the same placeholders as welcome messages.">
                          <textarea rows={3} maxLength={1000} value={settings.goodbye_message || ""} onChange={(e) => update("goodbye_message", e.target.value)} placeholder="{user} has left **{server}**." />
                        </SettingsField>
                      </div>
                      <SettingsField label="Embed color"><input value={settings.goodbye_color} maxLength={7} onChange={(e) => update("goodbye_color", e.target.value)} placeholder="#704898" /></SettingsField>
                      <SettingsField label="Image URL"><input type="url" value={settings.goodbye_image_url || ""} onChange={(e) => update("goodbye_image_url", e.target.value)} placeholder="https://…" /></SettingsField>
                    </div>
                  </section>

                  <section className="card settings__section">
                    <div className="settings__title-row">
                      <h2>Member verification</h2>
                      <span className="tag">Pair with /verify_setup</span>
                    </div>
                    <div className="settings__grid">
                      <SettingsField label="Verification channel">
                        <select value={settings.verify_channel_id || ""} onChange={(e) => update("verify_channel_id", e.target.value)}>
                          <option value="">Disabled</option>{channelOptions}
                        </select>
                      </SettingsField>
                      <SettingsField label="Verification role">
                        <select value={settings.verify_role_id || ""} onChange={(e) => update("verify_role_id", e.target.value)}>
                          <option value="">Disabled</option>{roleOptions}
                        </select>
                      </SettingsField>
                    </div>
                    <p className="settings__help">The dashboard saves the verification configuration. The in-server /verify_setup command is still responsible for posting a new verification panel message.</p>
                  </section>

                  <section className="card settings__section">
                    <h2>AutoMod</h2>
                    <p>Choose a log channel and enable the protections you want. Filters remain off until selected.</p>
                    <SettingsField label="AutoMod log channel">
                      <select value={settings.features.automod.log_channel_id || ""} onChange={(e) => updateFeature("automod", "log_channel_id", e.target.value)}>
                        <option value="">Disabled</option>{channelOptions}
                      </select>
                    </SettingsField>
                    <div className="settings__checks">
                      {[
                        ["invites", "Discord invite links"],
                        ["links", "External links"],
                        ["spam", "Message bursts"],
                        ["mentions", "Mention spam"],
                      ].map(([value, label]) => (
                        <label className="settings-check" key={value}>
                          <input type="checkbox" checked={settings.features.automod.enabled_filters.includes(value)} disabled={!settings.features.automod.log_channel_id} onChange={(e) => updateFeatureList("automod", "enabled_filters", value, e.target.checked)} />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                    <p className="settings__help">Disabling the log channel turns off AutoMod configuration. Existing exemption lists are preserved while it is enabled.</p>
                  </section>

                  <section className="card settings__section">
                    <h2>Audit logging</h2>
                    <p>Send selected server activity to a dedicated log channel.</p>
                    <SettingsField label="Audit log channel">
                      <select value={settings.features.auditlog.log_channel_id || ""} onChange={(e) => updateFeature("auditlog", "log_channel_id", e.target.value)}>
                        <option value="">Disabled</option>{channelOptions}
                      </select>
                    </SettingsField>
                    <div className="settings__checks">
                      {[
                        ["members", "Member activity"],
                        ["roles", "Role changes"],
                        ["channels", "Channel changes"],
                        ["messages", "Message edits and deletions"],
                        ["voice", "Voice activity"],
                      ].map(([value, label]) => (
                        <label className="settings-check" key={value}>
                          <input type="checkbox" checked={settings.features.auditlog.enabled_events.includes(value)} disabled={!settings.features.auditlog.log_channel_id} onChange={(e) => updateFeatureList("auditlog", "enabled_events", value, e.target.checked)} />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </section>

                  <section className="card settings__section">
                    <h2>Leveling</h2>
                    <p>Control XP and choose where level-up messages are announced.</p>
                    <label className="settings-check">
                      <input type="checkbox" checked={settings.features.leveling.enabled} onChange={(e) => updateFeature("leveling", "enabled", e.target.checked)} />
                      <span>Enable server leveling</span>
                    </label>
                    <SettingsField label="Level-up announcement channel">
                      <select value={settings.features.leveling.announce_channel_id || ""} onChange={(e) => updateFeature("leveling", "announce_channel_id", e.target.value)}>
                        <option value="">Use the channel where XP was earned</option>{channelOptions}
                      </select>
                    </SettingsField>
                    <SettingsField label="Level-up image URL" hint="Optional image displayed in the level-up embed.">
                      <input
                        type="url"
                        value={settings.features.leveling.image_url || ""}
                        onChange={(e) => updateFeature("leveling", "image_url", e.target.value)}
                        placeholder="https://…"
                      />
                    </SettingsField>
                    <div className="settings__wide">
                      <SettingsField label="Level-up message" hint="Placeholders: {mention}, {user}, {level}, {server}.">
                        <textarea
                          rows={3}
                          maxLength={1000}
                          value={settings.features.leveling.message || ""}
                          onChange={(e) => updateFeature("leveling", "message", e.target.value)}
                          placeholder="{mention} reached level {level}!"
                        />
                      </SettingsField>
                    </div>
                  </section>

                  {settingsError && <p className="notice notice--error" role="alert">{settingsError}</p>}
                  {notice && <p className="notice notice--success" role="status">{notice}</p>}
                  <div className="settings__actions">
                    <span>Only server owners and members with Manage Server can save.</span>
                    <button className="btn btn--primary" type="submit" disabled={saving || settingsLoading}>
                      <Save size={16} aria-hidden="true" /> {saving ? "Saving…" : "Save server settings"}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </section>
      </div>
    </SiteLayout>
  );
}
