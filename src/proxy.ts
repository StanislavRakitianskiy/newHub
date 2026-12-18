import { NextResponse, type NextRequest } from "next/server";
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

// Requires a valid session for every page and API route except PUBLIC_PATHS.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC_PATHS.has(pathname) || (await hasValidSession(request))) {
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
