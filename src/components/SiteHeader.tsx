import Link from "next/link";
import { Suspense } from "react";
import { sectionsConfig } from "@config/sections";
import { HeaderNav, NavItems, type NavItem } from "./HeaderNav";
import { RefreshButton } from "./RefreshButton";

// Sections are already sorted by `order` when the config is parsed.
const navItems: NavItem[] = [
  { href: "/", title: "Головна" },
  ...sectionsConfig.sections.map((section) => ({ href: `/${section.id}`, title: section.title })),
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          News Hub
        </Link>

        {/* Full-width second row on phones (scrolls horizontally), inline on wider screens. */}
        <nav
          aria-label="Відділення"
          className="order-last -mx-4 w-[calc(100%+2rem)] overflow-x-auto px-4 [scrollbar-width:none] sm:order-none sm:mx-0 sm:w-auto sm:flex-1 sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          <Suspense fallback={<NavItems items={navItems} pathname={null} />}>
            <HeaderNav items={navItems} />
          </Suspense>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          <RefreshButton variant="compact" />
          {/* A plain form works without JavaScript; the route answers 303 → /login. */}
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              Вийти
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
