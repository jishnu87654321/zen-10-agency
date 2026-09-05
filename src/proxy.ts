import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Known malicious vulnerability scanner user-agents
const BLOCKED_USER_AGENTS = [
  "sqlmap",
  "nikto",
  "dirbuster",
  "gobuster",
  "wpscan",
  "nuclei",
  "masscan",
  "acunetix",
  "nmap",
  "zgrab",
  "shodan",
  "censys",
  "nessus",
  "openvas",
];

// Blocked probes for sensitive config files & common CMS exploits
const BLOCKED_PATH_PATTERNS = [
  /\/\.env/i,
  /\/\.git/i,
  /\/\.aws/i,
  /\/\.ssh/i,
  /\/\.DS_Store/i,
  /\/wp-login\.php/i,
  /\/wp-admin/i,
  /\/xmlrpc\.php/i,
  /\/phpmyadmin/i,
  /\/pma/i,
  /\/adminer/i,
  /\/cgi-bin/i,
  /\/eval-stdin\.php/i,
  /\/\.well-known\/security\.txt\.bak/i,
  /\.bak$/i,
  /\.sql$/i,
  /\.zip$/i,
  /\.tar\.gz$/i,
];

// Allowed HTTP methods
const ALLOWED_METHODS = ["GET", "POST", "PATCH", "DELETE", "HEAD", "OPTIONS"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();
  const userAgent = request.headers.get("user-agent")?.toLowerCase() || "";

  // 1. Block unauthorized HTTP methods (TRACE, TRACK, CONNECT, DEBUG)
  if (!ALLOWED_METHODS.includes(method)) {
    return new NextResponse(JSON.stringify({ error: "Method Not Allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 2. Block malicious automated vulnerability scanners
  if (BLOCKED_USER_AGENTS.some((agent) => userAgent.includes(agent))) {
    return new NextResponse(JSON.stringify({ error: "Access Denied" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  // 3. Block path traversal attempts (e.g. /../ or %2e%2e)
  const decodedPath = decodeURIComponent(pathname);
  if (
    pathname.includes("..") ||
    pathname.includes("%2e%2e") ||
    decodedPath.includes("..") ||
    pathname.includes("//")
  ) {
    if (pathname !== "//") {
      return new NextResponse("Bad Request - Path Traversal Detected", { status: 400 });
    }
  }

  // 4. Block common probe targets for sensitive files
  if (BLOCKED_PATH_PATTERNS.some((pattern) => pattern.test(pathname))) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const response = NextResponse.next();

  // Edge-level security headers reinforcement
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set("X-Robots-Tag", pathname.startsWith("/admin") || pathname.startsWith("/api") ? "noindex, nofollow" : "all");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for Next.js internal static files (_next/static, _next/image, favicon.ico)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
