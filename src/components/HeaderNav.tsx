"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface NavItem {
  href: string;
  title: string;
}

function isActive(href: string, pathname: string | null): boolean {
  if (pathname === null) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

// Presentational list; also used as the Suspense fallback (no active item yet).
export function NavItems({ items, pathname }: { items: NavItem[]; pathname: string | null }) {
  return (
    <ul className="flex gap-1">
      {items.map((item) => {
        const active = isActive(item.href, pathname);
        return (
          <li key={item.href} className="shrink-0">
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                "block rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors " +
                (active
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                  : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100")
              }
            >
              {item.title}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function HeaderNav({ items }: { items: NavItem[] }) {
  return <NavItems items={items} pathname={usePathname()} />;
}
