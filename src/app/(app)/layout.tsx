import { RefreshProvider } from "@/components/RefreshProvider";
import { SiteHeader } from "@/components/SiteHeader";

// Pages behind the login: the sticky header on top, page content below.
// RefreshProvider shares one refresh state between the header button and the home page button.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <RefreshProvider>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </div>
    </RefreshProvider>
  );
}
