import { SiteShell } from "./components/site-shell";
import { CertificationsPage } from "./pages/certifications-page";
import { NotFoundPage } from "./pages/not-found-page";

export type PageId = "home" | "not-found";

export function App({ page }: { page: PageId }) {
  return <SiteShell>{page === "home" ? <CertificationsPage /> : <NotFoundPage />}</SiteShell>;
}
