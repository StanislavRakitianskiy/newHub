import Link from "next/link";
import type { Section } from "@/lib/config";

interface SectionTabsProps {
  section: Section;
  // null while the page is streaming in (Suspense fallback): no tab is highlighted yet.
  activeTabId: string | null;
}

// Tabs of a section as plain links: the active tab lives in ?tab=… and the feed is rendered on the server.
export function SectionTabs({ section, activeTabId }: SectionTabsProps) {
  return (
    <nav
      aria-label={`Вкладки: ${section.title}`}
      className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-1 rounded-full bg-zinc-100 p-1 dark:bg-zinc-900">
        {section.tabs.map((tab) => {
          const active = tab.id === activeTabId;
          return (
            <li key={tab.id} className="shrink-0">
              <Link
                href={{ pathname: `/${section.id}`, query: { tab: tab.id } }}
                aria-current={active ? "page" : undefined}
                scroll={false}
                className={
                  "block rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap transition-colors " +
                  (active
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-700 dark:text-zinc-50"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100")
                }
              >
                {tab.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
