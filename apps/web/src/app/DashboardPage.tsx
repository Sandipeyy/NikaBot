import { useEffect, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, LogOut, Server, ShieldCheck } from "lucide-react";

type User = { id: string; username: string; globalName: string | null; avatar: string | null };
type Guild = { id: string; name: string; icon: string | null; owner: boolean; botPresent: boolean };
type MeResponse = { authenticated: boolean; user?: User };

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

function avatarUrl(user: User): string | null {
  return user.avatar ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=96` : null;
}

function guildIcon(guild: Guild): string | null {
  return guild.icon ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=96` : null;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <a className="brand" href="/" aria-label="NikaBot home">
          <span className="brand-mark">N</span>
          <span>Nika<span className="brand-light">Bot</span></span>
        </a>
        <a className="commands-back" href="/"><ArrowLeft size={15} /> Back to website</a>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-heading">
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

            <div className="dashboard-list-heading">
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
                      onClick={() => setSelected(active ? null : guild.id)}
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
              <div className="dashboard-selection">
                <strong>Server selected</strong>
                <p>Server settings are being connected in the next update.</p>
              </div>
            )}
          </>
        )}
        {error && <button className="dashboard-retry" type="button" onClick={() => window.location.reload()}>Try again</button>}
      </main>
      <footer className="dashboard-footer"><a href="/">NikaBot</a><span>Server management</span></footer>
    </div>
  );
}
