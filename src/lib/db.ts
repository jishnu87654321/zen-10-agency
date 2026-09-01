import { neon } from "@neondatabase/serverless";
import fs from "fs";
import path from "path";

export interface Lead {
  id: string;
  name: string;
  email: string;
  brief: string;
  budget: string;
  status: "New" | "Contacted" | "In Progress" | "Completed";
  createdAt: string;
}

const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgresql://neondb_owner:npg_klG3uL1szaTV@ep-floral-breeze-az9okp9s-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

// Local fallback storage
const DATA_DIR = path.resolve(process.cwd(), "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

function ensureLocalStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, JSON.stringify([], null, 2));
  }
}

// Initialize Neon DB Table schema
let tableInitialized = false;
async function ensureNeonTable() {
  if (!sql || tableInitialized) return;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        brief TEXT NOT NULL,
        budget TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'New',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      )
    `;
    tableInitialized = true;
  } catch (err) {
    console.error("Neon DB table initialization error:", err);
  }
}

export async function getLeads(): Promise<Lead[]> {
  if (sql) {
    try {
      await ensureNeonTable();
      const rows = await sql`
        SELECT id, name, email, brief, budget, status, created_at AS "createdAt"
        FROM leads
        ORDER BY created_at DESC
      `;
      return rows.map((r: any) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        brief: r.brief,
        budget: r.budget,
        status: (r.status as Lead["status"]) || "New",
        createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString()
      }));
    } catch (err) {
      console.error("Neon DB query error, falling back to local storage:", err);
    }
  }

  ensureLocalStorage();
  try {
    const raw = fs.readFileSync(LEADS_FILE, "utf-8");
    return JSON.parse(raw) as Lead[];
  } catch (err) {
    console.error("Error reading local leads file:", err);
    return [];
  }
}

export async function saveLead(leadData: Omit<Lead, "id" | "status" | "createdAt">): Promise<Lead> {
  const newLead: Lead = {
    id: `lead-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
    name: leadData.name,
    email: leadData.email,
    brief: leadData.brief,
    budget: leadData.budget,
    status: "New",
    createdAt: new Date().toISOString()
  };

  if (sql) {
    try {
      await ensureNeonTable();
      await sql`
        INSERT INTO leads (id, name, email, brief, budget, status, created_at)
        VALUES (${newLead.id}, ${newLead.name}, ${newLead.email}, ${newLead.brief}, ${newLead.budget}, ${newLead.status}, ${newLead.createdAt})
      `;
      return newLead;
    } catch (err) {
      console.error("Neon DB insert error, saving to local fallback:", err);
    }
  }

  ensureLocalStorage();
  const leads = await getLeads();
  leads.unshift(newLead);
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
  return newLead;
}

export async function updateLeadStatus(id: string, status: Lead["status"]): Promise<boolean> {
  if (sql) {
    try {
      await ensureNeonTable();
      await sql`
        UPDATE leads
        SET status = ${status}
        WHERE id = ${id}
      `;
      return true;
    } catch (err) {
      console.error("Neon DB status update error:", err);
    }
  }

  ensureLocalStorage();
  const leads = await getLeads();
  const index = leads.findIndex((l) => l.id === id);
  if (index === -1) return false;
  leads[index].status = status;
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
  return true;
}

export async function deleteLead(id: string): Promise<boolean> {
  if (sql) {
    try {
      await ensureNeonTable();
      await sql`
        DELETE FROM leads
        WHERE id = ${id}
      `;
      return true;
    } catch (err) {
      console.error("Neon DB delete error:", err);
    }
  }

  ensureLocalStorage();
  const leads = await getLeads();
  const filtered = leads.filter((l) => l.id !== id);
  if (filtered.length === leads.length) return false;
  fs.writeFileSync(LEADS_FILE, JSON.stringify(filtered, null, 2));
  return true;
}
