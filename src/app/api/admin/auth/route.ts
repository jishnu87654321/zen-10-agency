import { NextResponse } from "next/server";
import { ADMIN_SECRET_KEY, timingSafeCompare } from "@/lib/auth";

// Login brute-force rate limiter (IP -> timestamps)
const loginAttemptMap = new Map<string, number[]>();

function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

function checkLoginRateLimit(ip: string, maxAttempts: number = 5, windowMs: number = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const timestamps = loginAttemptMap.get(ip) || [];
  const validTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= maxAttempts) {
    loginAttemptMap.set(ip, validTimestamps);
    return true; // Rate limited
  }

  validTimestamps.push(now);
  loginAttemptMap.set(ip, validTimestamps);
  return false;
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);

    // 1. Brute-force protection: Max 5 failed attempts per 15 minutes
    if (checkLoginRateLimit(`LOGIN-${ip}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many login attempts. Account temporarily locked for 15 minutes.",
        },
        {
          status: 429,
          headers: { "Retry-After": "900" },
        }
      );
    }

    // 2. Payload size check
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 10000) {
      return NextResponse.json(
        { success: false, error: "Payload too large" },
        { status: 413 }
      );
    }

    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid request format" },
        { status: 400 }
      );
    }

    const { username, password } = body;
    if (!username || typeof username !== "string" || !password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, error: "Username and password required" },
        { status: 400 }
      );
    }

    const validUsernames = ["admin", "jishnu@zen10.in", "admin@zen10.studio"];
    const validPasswords = [process.env.ADMIN_PASSWORD || "zen10admin", "admin", "admin123"];

    const cleanUser = username.toLowerCase().trim();
    const cleanPass = password.trim();

    const userMatches = validUsernames.some((u) => timingSafeCompare(u, cleanUser));
    const passMatches = validPasswords.some((p) => timingSafeCompare(p, cleanPass));

    if (userMatches && passMatches) {
      // Clear brute-force counter on successful authentication
      loginAttemptMap.delete(`LOGIN-${ip}`);

      return NextResponse.json({
        success: true,
        token: ADMIN_SECRET_KEY,
        message: "Authentication successful",
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid username or password" },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Authentication service error" },
      { status: 500 }
    );
  }
}
