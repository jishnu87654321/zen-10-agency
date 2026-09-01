import { NextResponse } from "next/server";
import { getLeads, saveLead, updateLeadStatus, deleteLead } from "@/lib/db";

// Helper function to sanitize user inputs and prevent XSS injection
function sanitizeInput(str: string, maxLength: number = 1000): string {
  if (typeof str !== "string") return "";
  return str
    .trim()
    .substring(0, maxLength)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export async function GET() {
  try {
    const leads = await getLeads();
    return NextResponse.json({ success: true, leads });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to fetch leads" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, brief, budget } = body;

    if (!name || !email || !brief) {
      return NextResponse.json(
        { success: false, error: "Missing required fields (name, email, brief)" },
        { status: 400 }
      );
    }

    // OWASP Sanitization & Payload Cap Rules
    const cleanName = sanitizeInput(name, 200);
    const cleanEmail = sanitizeInput(email, 200);
    const cleanBrief = sanitizeInput(brief, 4000);
    const cleanBudget = sanitizeInput(budget || "₹10,000 - ₹15,000", 100);

    const lead = await saveLead({
      name: cleanName,
      email: cleanEmail,
      brief: cleanBrief,
      budget: cleanBudget
    });

    return NextResponse.json({ success: true, lead }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to submit brief" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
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

    const success = await updateLeadStatus(sanitizeInput(id, 100), status);
    if (!success) {
      return NextResponse.json(
        { success: false, error: "Lead not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to update lead status" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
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
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to delete lead" },
      { status: 500 }
    );
  }
}
