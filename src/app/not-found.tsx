import { NotFoundView } from "@/components/NotFoundView";
import { RefreshProvider } from "@/components/RefreshProvider";
import { SiteHeader } from "@/components/SiteHeader";

// Unmatched URLs and the 404 rewrite from src/proxy.ts: outside the (app) layout,
// so the header (with its RefreshProvider) and the page container are repeated here.
export default function NotFound() {
  return (
    <RefreshProvider>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        <NotFoundView />
      </div>
    </RefreshProvider>
  );
}
