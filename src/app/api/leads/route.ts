import { NextResponse } from "next/server";
import { getLeads, saveLead, updateLeadStatus, deleteLead } from "@/lib/db";
import { verifyAdminAuth } from "@/lib/auth";

// In-Memory Rate Limiter Map (IP Address -> Array of Timestamps)
const rateLimitMap = new Map<string, number[]>();

function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();

  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  return "127.0.0.1";
}

function checkRateLimit(ip: string, limit: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) || [];
  const validTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= limit) {
    rateLimitMap.set(ip, validTimestamps);
    return true; // Rate limit exceeded
  }

  validTimestamps.push(now);
  rateLimitMap.set(ip, validTimestamps);
  return false; // Allowed
}

// Advanced sanitizer: removes null bytes, control characters, and escapes dangerous HTML entities
function sanitizeInput(str: unknown, maxLength: number = 1000): string {
  if (typeof str !== "string") return "";
  return str
    .replace(/\0/g, "") // Strip null bytes
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "") // Strip non-printable ASCII control characters
    .trim()
    .substring(0, maxLength)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export async function GET(req: Request) {
  try {
    // 1. Authorization check for leads access
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access. Admin credentials required." },
        { status: 401 }
      );
    }

    // 2. Rate limit for GET operations
    const ip = getClientIp(req);
    if (checkRateLimit(`GET-${ip}`, 60, 60000)) {
      return NextResponse.json(
        { success: false, error: "Too many requests. Please wait a minute." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const leads = await getLeads();
    return NextResponse.json({ success: true, leads });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch leads" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    
    // 1. Strict Rate limit: Max 5 POST submissions per 10 minutes per IP
    const tenMinutesMs = 10 * 60 * 1000;
    if (checkRateLimit(`POST-${ip}`, 5, tenMinutesMs)) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Rate limit exceeded. Too many brief submissions from your IP. Please try again in 10 minutes." 
        },
        { 
          status: 429, 
          headers: { 
            "Retry-After": "600",
            "Content-Type": "application/json"
          } 
        }
      );
    }

    // 2. Request payload size check (DoS mitigation)
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 50000) {
      return NextResponse.json(
        { success: false, error: "Payload too large. Maximum 50KB allowed." },
        { status: 413 }
      );
    }

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, error: "Invalid request payload format" },
        { status: 400 }
      );
    }

    const { name, email, brief, budget } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Missing or invalid name" },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { success: false, error: "Missing or invalid email" },
        { status: 400 }
      );
    }

    if (!brief || typeof brief !== "string" || !brief.trim()) {
      return NextResponse.json(
        { success: false, error: "Missing or invalid brief" },
        { status: 400 }
      );
    }

    // ReDoS-safe email validation (RFC 5322 standard compatible, supports phone-inquiry alias)
    const emailTrimmed = email.trim();
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
    if (emailTrimmed.length > 254 || !emailRegex.test(emailTrimmed)) {
      return NextResponse.json(
        { success: false, error: "Invalid email format" },
        { status: 400 }
      );
    }

    // OWASP Sanitization & Payload Cap Rules
    const cleanName = sanitizeInput(name, 200);
    const cleanEmail = sanitizeInput(emailTrimmed, 200);
    const cleanBrief = sanitizeInput(brief, 4000);
    const cleanBudget = sanitizeInput(budget || "Essential Website", 100);

    const lead = await saveLead({
      name: cleanName,
      email: cleanEmail,
      brief: cleanBrief,
      budget: cleanBudget
    });

    return NextResponse.json({ success: true, lead }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to submit brief" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access. Admin credentials required." },
        { status: 401 }
      );
    }

    const ip = getClientIp(req);
    if (checkRateLimit(`PATCH-${ip}`, 30, 60000)) {
      return NextResponse.json(
        { success: false, error: "Too many status update requests." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: "Invalid request format" },
        { status: 400 }
      );
    }

    const { id, status } = body;

    if (!id || typeof id !== "string" || !status || typeof status !== "string") {
      return NextResponse.json(
        { success: false, error: "Missing id or status" },
        { status: 400 }
      );
    }

    const validStatuses = ["New", "Contacted", "In Progress", "Completed"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: "Invalid status value" },
        { status: 400 }
      );
    }

    const success = await updateLeadStatus(sanitizeInput(id, 100), status as "New" | "Contacted" | "In Progress" | "Completed");
    if (!success) {
      return NextResponse.json(
        { success: false, error: "Lead not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update lead status" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access. Admin credentials required." },
        { status: 401 }
      );
    }

    const ip = getClientIp(req);
    if (checkRateLimit(`DELETE-${ip}`, 20, 60000)) {
      return NextResponse.json(
        { success: false, error: "Too many delete requests." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id || typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { success: false, error: "Missing lead id" },
        { status: 400 }
      );
    }

    const success = await deleteLead(sanitizeInput(id, 100));
    if (!success) {
      return NextResponse.json(
        { success: false, error: "Lead not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to delete lead" },
      { status: 500 }
    );
  }
}
