import { NextResponse, type NextRequest } from "next/server";
import { sectionsConfig } from "@config/sections";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth/session";

// Reachable without a session. /api/internal/config checks its own X-Internal-Secret;
// /api/auth/login is where the session is obtained.
const PUBLIC_PATHS = new Set(["/login", "/api/auth/login", "/api/health", "/api/internal/config"]);

async function hasValidSession(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) {
    return false;
  }
  try {
    return await verifySessionToken(token);
  } catch (error) {
    console.error("Cannot verify session", error);
    return false;
  }
}

// Top-level entries of src/app other than the [sectionId] route. Add a new top-level page here,
// otherwise its URL is answered with 404 by isUnknownSectionPath().
const STATIC_TOP_LEVEL_SEGMENTS = new Set(["login", "api"]);
const SECTION_IDS = new Set(sectionsConfig.sections.map((section) => section.id));

// "/<id>" that is neither a static page nor a section from config/sections.ts.
// Checked here because the [sectionId] page streams its shell with status 200
// before it can call notFound(), so a real 404 status has to come from Proxy.
function isUnknownSectionPath(pathname: string): boolean {
  const match = /^\/([^/]+)\/?$/.exec(pathname);
  return (
    match !== null && !STATIC_TOP_LEVEL_SEGMENTS.has(match[1]) && !SECTION_IDS.has(match[1])
  );
}

// Requires a valid session for every page and API route except PUBLIC_PATHS.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  if (await hasValidSession(request)) {
    if (isUnknownSectionPath(pathname)) {
      return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
    }
    return NextResponse.next();
  }

  if (pathname === "/api" || pathname.startsWith("/api/")) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const loginUrl = new URL("/login", request.url);
  if (pathname !== "/") {
    loginUrl.searchParams.set("next", pathname + search);
  }
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Skip Next.js build assets, image optimization and static files from public/.
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
