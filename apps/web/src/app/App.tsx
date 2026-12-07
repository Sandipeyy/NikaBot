import { usePath } from "../components/router";
import BlogArticlePage from "./BlogArticlePage";
import BlogPage from "./BlogPage";
import CommandsPage from "./CommandsPage";
import CreditsPage from "./CreditsPage";
import DashboardPage from "./DashboardPage";
import HomePage from "./HomePage";
import { PrivacyPage, TermsPage } from "./LegalPages";
import StatusPage from "./StatusPage";
import SupportPage from "./SupportPage";

export default function App() {
  const path = usePath();
  if (path.startsWith("/blog/")) return <BlogArticlePage />;

  switch (path) {
    case "/commands": return <CommandsPage />;
    case "/status": return <StatusPage />;
    case "/dashboard": return <DashboardPage />;
    case "/blog": return <BlogPage />;
    case "/credits": return <CreditsPage />;
    case "/support": return <SupportPage />;
    case "/privacy": return <PrivacyPage />;
    case "/terms": return <TermsPage />;
    default: return <HomePage />;
  }
}
