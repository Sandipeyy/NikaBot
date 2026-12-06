import { usePath } from "../components/router";
import ChangelogPage from "./ChangelogPage";
import CommandsPage from "./CommandsPage";
import DashboardPage from "./DashboardPage";
import HomePage from "./HomePage";
import { PrivacyPage, TermsPage } from "./LegalPages";
import StatusPage from "./StatusPage";
import SupportPage from "./SupportPage";

export default function App() {
  switch (usePath()) {
    case "/commands": return <CommandsPage />;
    case "/status": return <StatusPage />;
    case "/dashboard": return <DashboardPage />;
    case "/changelog": return <ChangelogPage />;
    case "/support": return <SupportPage />;
    case "/privacy": return <PrivacyPage />;
    case "/terms": return <TermsPage />;
    default: return <HomePage />;
  }
}
