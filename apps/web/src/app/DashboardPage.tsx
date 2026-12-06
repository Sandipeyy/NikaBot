import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, LayoutDashboard, LogOut, Menu, Save, Server, Settings2, ShieldCheck, X, Leaf } from "lucide-react";

type User = { id: string; username: string; globalName: string | null; avatar: string | null };
type Guild = { id: string; name: string; icon: string | null; owner: boolean; botPresent: boolean };
type MeResponse = { authenticated: boolean; user?: User };
type Channel = { id: string; name: string; type: "text" };
type Role = { id: string; name: string; managed: boolean; assignable: boolean };
type Settings = {
  prefix: string;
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
type SettingsResponse = { guild: { id: string; name: string }; settings: Settings; channels: Channel[]; roles: Role[] };

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

const emptySettings: Settings = {
  prefix: "!",
  welcome_channel_id: null,
  welcome_message: null,
  welcome_image_url: null,
  welcome_title: null,
  welcome_color: "#245B58",
  goodbye_channel_id: null,
  goodbye_message: null,
  goodbye_image_url: null,
  goodbye_title: null,
  goodbye_color: "#245B58",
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
  return <label className="settings-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>;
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!apiUrl) {
      setError("Dashboard sign-in is not configured yet.");
      setLoading(false);
      return;
    }
    const load = async () => {
      try {
        const response = await fetch(apiUrl + "/api/me", { credentials: "include", cache: "no-store" });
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
        const guildResponse = await fetch(apiUrl + "/api/guilds", { credentials: "include", cache: "no-store" });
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
    if (apiUrl) window.location.assign(apiUrl + "/auth/discord");
  };

  const signOut = async () => {
    if (!apiUrl) return;
    await fetch(apiUrl + "/api/logout", { method: "POST", credentials: "include" });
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
    try {
      const response = await fetch(`${apiUrl}/api/guilds/${guild.id}/settings`, {
        credentials: "include",
        cache: "no-store",
      });
      const data = await response.json() as SettingsResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "Couldn't load this server's settings.");
      setSettings({ ...emptySettings, ...data.settings, welcome_color: data.settings.welcome_color || "#245B58", goodbye_color: data.settings.goodbye_color || "#245B58" });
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

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!apiUrl || !selected) return;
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
      welcome_color: settings.welcome_color?.trim() || "#245B58",
      goodbye_channel_id: settings.goodbye_channel_id || null,
      goodbye_message: settings.goodbye_channel_id ? (settings.goodbye_message?.trim() || "{user} has left **{server}**.") : null,
      goodbye_image_url: settings.goodbye_image_url?.trim() || null,
      goodbye_title: settings.goodbye_title?.trim() || null,
      goodbye_color: settings.goodbye_color?.trim() || "#245B58",
      autorole_id: settings.autorole_id || null,
      verify_channel_id: settings.verify_channel_id || null,
      verify_role_id: settings.verify_role_id || null,
    };
    try {
      const response = await fetch(`${apiUrl}/api/guilds/${selected}/settings`, {
        method: "PUT",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json() as { saved?: boolean; settings?: Settings; error?: string };
      if (!response.ok) throw new Error(data.error || "Settings couldn't be saved.");
      if (data.settings) setSettings({ ...emptySettings, ...data.settings, welcome_color: data.settings.welcome_color || "#245B58", goodbye_color: data.settings.goodbye_color || "#245B58" });
      setNotice("Your server settings have been saved.");
    } catch (err) {
      setSettingsError(err instanceof Error ? err.message : "Settings couldn't be saved.");
    } finally {
      setSaving(false);
    }
  };

  const selectedGuild = guilds.find((guild) => guild.id === selected);

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <a className="brand" href="/" aria-label="NikaBot home">
          <span className="brand-mark"><Leaf size={20} strokeWidth={1.9} /></span>
          <span>Nika<span className="brand-light">Bot</span></span>
        </a>
        <div className="dashboard-header-actions"><a className="commands-back" href="/"><ArrowLeft size={15} /> Back to website</a><button className="dashboard-menu-toggle" type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "Close dashboard navigation" : "Open dashboard navigation"} aria-expanded={mobileMenuOpen}>{mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}</button></div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-layout">
          <aside className={mobileMenuOpen ? "dashboard-sidebar is-open" : "dashboard-sidebar"} aria-label="Dashboard navigation">
            <span className="dashboard-sidebar-label">WORKSPACE</span>
            <a className="dashboard-nav-link active" href="#overview" onClick={() => setMobileMenuOpen(false)}><LayoutDashboard size={16} /> Overview</a>
            <a className="dashboard-nav-link" href="#servers" onClick={() => setMobileMenuOpen(false)}><Server size={16} /> Your servers</a>
            <a className="dashboard-nav-link" href="#configuration" onClick={() => setMobileMenuOpen(false)}><Settings2 size={16} /> Configuration</a>
            <div className="dashboard-sidebar-note"><span className="dashboard-sidebar-note-dot" /> Your settings are saved to the selected server.</div>
          </aside>
          <div className="dashboard-content">
        <div className="dashboard-heading" id="overview">
          <span className="section-kicker">NIKABOT DASHBOARD</span>
          <h1>Manage your <span>server.</span></h1>
          <p>Choose a server to continue.</p>
        </div>

        {loading ? (
          <div className="dashboard-message">Loading your account…</div>
        ) : error ? (
          <div className="dashboard-message dashboard-error">{error}</div>
        ) : !user ? (
          <section className="dashboard-signin">
            <div className="dashboard-signin-icon"><ShieldCheck size={23} /></div>
            <h2>Sign in with Discord</h2>
            <p>Use your Discord account to see the servers you own or manage.</p>
            <button className="button button-primary" type="button" onClick={signIn}>
              Continue with Discord <ArrowUpRight size={16} />
            </button>
          </section>
        ) : (
          <>
            <div className="dashboard-account">
              <div className="dashboard-user">
                {avatarUrl(user) ? <img src={avatarUrl(user)!} alt="" /> : <span>{(user.globalName || user.username).slice(0, 1).toUpperCase()}</span>}
                <div><strong>{user.globalName || user.username}</strong><small>@{user.username}</small></div>
              </div>
              <button className="dashboard-logout" type="button" onClick={() => void signOut()}>
                <LogOut size={15} /> Sign out
              </button>
            </div>

            <div className="dashboard-list-heading" id="servers">
              <div><h2>Your servers</h2><p>{guilds.length} server{guilds.length === 1 ? "" : "s"} you can manage</p></div>
            </div>

            {guilds.length === 0 ? (
              <div className="dashboard-message">No manageable servers were found on this account.</div>
            ) : (
              <div className="dashboard-guild-list">
                {guilds.map((guild) => {
                  const active = selected === guild.id;
                  return (
                    <button
                      className={active ? "dashboard-guild selected" : "dashboard-guild"}
                      type="button"
                      key={guild.id}
                      disabled={!guild.botPresent}
                      onClick={() => void selectGuild(guild)}
                    >
                      <span className="guild-avatar">
                        {guildIcon(guild) ? <img src={guildIcon(guild)!} alt="" /> : <Server size={19} />}
                      </span>
                      <span className="guild-details"><strong>{guild.name}</strong><small>{guild.botPresent ? (guild.owner ? "Owner · NikaBot added" : "Manager · NikaBot added") : "NikaBot not detected"}</small></span>
                      <span className="guild-select">{active ? <Check size={17} /> : <ChevronRight size={17} />}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {selected && (
              <section className="settings-panel" id="configuration">
                <div className="settings-panel-heading">
                  <div><span className="section-kicker">SERVER CONFIGURATION</span><h2>{selectedGuild?.name || "Selected server"}</h2><p>Changes are applied to this server's bot configuration.</p></div>
                  <button className="settings-close" type="button" onClick={() => setSelected(null)}>Close</button>
                </div>
                {settingsLoading ? (
                  <div className="dashboard-message">Loading server settings…</div>
                ) : settingsError && channels.length === 0 && roles.length === 0 ? (
                  <div className="dashboard-message dashboard-error">{settingsError}</div>
                ) : (
                  <form className="settings-form" onSubmit={(event) => void saveSettings(event)}>
                    <section className="settings-section">
                      <div className="settings-section-title"><h3>General</h3><p>Text commands and server defaults.</p></div>
                      <div className="settings-grid">
                        <SettingsField label="Additional prefix" hint="1–5 characters. Nika's built-in aliases remain available.">
                          <input value={settings.prefix} maxLength={5} onChange={(e) => update("prefix", e.target.value)} />
                        </SettingsField>
                      </div>
                    </section>

                    <section className="settings-section">
                      <div className="settings-section-title"><h3>Welcome messages</h3><p>Send a message when someone joins.</p></div>
                      <div className="settings-grid">
                        <SettingsField label="Channel">
                          <select value={settings.welcome_channel_id || ""} onChange={(e) => update("welcome_channel_id", e.target.value)}>
                            <option value="">Disabled</option>{channels.map((channel) => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                          </select>
                        </SettingsField>
                        <SettingsField label="Embed title"><input value={settings.welcome_title || ""} maxLength={256} onChange={(e) => update("welcome_title", e.target.value)} placeholder="Welcome to {server}" /></SettingsField>
                        <SettingsField label="Message" hint="Available placeholders: {user}, {mention}, {server}, {count}, {avatar}, {created_at}, {joined_at}, {server_icon}.">
                          <textarea rows={3} maxLength={1000} value={settings.welcome_message || ""} onChange={(e) => update("welcome_message", e.target.value)} placeholder="Welcome {user} to **{server}**!" />
                        </SettingsField>
                        <SettingsField label="Embed color"><input value={settings.welcome_color} maxLength={7} onChange={(e) => update("welcome_color", e.target.value)} placeholder="#245B58" /></SettingsField>
                        <SettingsField label="Image URL"><input type="url" value={settings.welcome_image_url || ""} onChange={(e) => update("welcome_image_url", e.target.value)} placeholder="https://…" /></SettingsField>
                      </div>
                    </section>

                    <section className="settings-section">
                      <div className="settings-section-title"><h3>Goodbye messages</h3><p>Send a message when someone leaves.</p></div>
                      <div className="settings-grid">
                        <SettingsField label="Channel">
                          <select value={settings.goodbye_channel_id || ""} onChange={(e) => update("goodbye_channel_id", e.target.value)}>
                            <option value="">Disabled</option>{channels.map((channel) => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                          </select>
                        </SettingsField>
                        <SettingsField label="Embed title"><input value={settings.goodbye_title || ""} maxLength={256} onChange={(e) => update("goodbye_title", e.target.value)} placeholder="Goodbye from {server}" /></SettingsField>
                        <SettingsField label="Message" hint="Uses the same placeholders as welcome messages.">
                          <textarea rows={3} maxLength={1000} value={settings.goodbye_message || ""} onChange={(e) => update("goodbye_message", e.target.value)} placeholder="{user} has left **{server}**." />
                        </SettingsField>
                        <SettingsField label="Embed color"><input value={settings.goodbye_color} maxLength={7} onChange={(e) => update("goodbye_color", e.target.value)} placeholder="#245B58" /></SettingsField>
                        <SettingsField label="Image URL"><input type="url" value={settings.goodbye_image_url || ""} onChange={(e) => update("goodbye_image_url", e.target.value)} placeholder="https://…" /></SettingsField>
                      </div>
                    </section>

                    <section className="settings-section">
                      <div className="settings-section-title"><h3>Member roles</h3><p>Choose roles that NikaBot can safely assign.</p></div>
                      <div className="settings-grid">
                        <SettingsField label="Autorole" hint="Automatically assigned to new members.">
                          <select value={settings.autorole_id || ""} onChange={(e) => update("autorole_id", e.target.value)}>
                            <option value="">Disabled</option>{roles.filter((role) => role.assignable).map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                          </select>
                        </SettingsField>
                      </div>
                    </section>

                    <section className="settings-section">
                      <div className="settings-section-title"><h3>Verification</h3><p>Post a verification button and assign a role when members verify.</p></div>
                      <div className="settings-grid">
                        <SettingsField label="Verification channel">
                          <select value={settings.verify_channel_id || ""} onChange={(e) => update("verify_channel_id", e.target.value)}>
                            <option value="">Disabled</option>{channels.map((channel) => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                          </select>
                        </SettingsField>
                        <SettingsField label="Verification role">
                          <select value={settings.verify_role_id || ""} onChange={(e) => update("verify_role_id", e.target.value)}>
                            <option value="">Disabled</option>{roles.filter((role) => role.assignable).map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}
                          </select>
                        </SettingsField>
                      </div>
                      <p className="settings-help">The dashboard saves the verification configuration. The existing in-server /verify_setup command is still responsible for posting a new verification panel message.</p>
                    </section>

                    {settingsError && <p className="settings-feedback settings-feedback-error" role="alert">{settingsError}</p>}
                    {notice && <p className="settings-feedback" role="status">{notice}</p>}
                    <div className="settings-actions"><span>Only server owners and members with Manage Server can save.</span><button className="button button-primary" type="submit" disabled={saving || settingsLoading}><Save size={16} />{saving ? "Saving…" : "Save changes"}</button></div>
                  </form>
                )}
              </section>
            )}
          </>
        )}
        {error && <button className="dashboard-retry" type="button" onClick={() => window.location.reload()}>Try again</button>}
          </div>
        </div>
      </main>
      <footer className="dashboard-footer"><a href="/">NikaBot</a><span>Server management</span></footer>
    </div>
  );
}
