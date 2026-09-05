"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Lead } from "@/lib/db";

export default function AdminPage() {
  const [token, setToken] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("zen10-admin-token") || "";
    }
    return "";
  });
  const isAuthenticated = !!token;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<"ENQUIRIES" | "REGISTRATIONS" | "ALL">("ENQUIRIES");

  const fetchLeads = async (authToken?: string) => {
    const key = authToken || token;
    if (!key) return;
    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        headers: {
          "x-admin-key": key,
        },
      });
      if (res.status === 401) {
        handleLogout();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setLeads(data.leads);
      }
    } catch (err) {
      console.error("Failed to fetch leads:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    let isMounted = true;

    fetch("/api/leads", {
      headers: {
        "x-admin-key": token,
      },
    })
      .then((res) => {
        if (res.status === 401) {
          handleLogout();
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (isMounted && data && data.success) {
          setLeads(data.leads);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch leads:", err);
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (res.ok && data.success && data.token) {
        setToken(data.token);
        sessionStorage.setItem("zen10-admin-token", data.token);
        fetchLeads(data.token);
      } else {
        setLoginError(data.error || "Invalid admin credentials.");
      }
    } catch (err) {
      setLoginError("Failed to connect to authentication service.");
    }
  };

  const handleLogout = () => {
    setToken("");
    sessionStorage.removeItem("zen10-admin-token");
  };

  const handleStatusChange = async (id: string, newStatus: Lead["status"]) => {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "x-admin-key": token
        },
        body: JSON.stringify({ id, status: newStatus })
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l))
        );
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!confirm("Are you sure you want to delete this submission?")) return;
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: {
          "x-admin-key": token
        }
      });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete lead:", err);
    }
  };

  // Helper to categorize lead type
  const isEnquiry = (lead: Lead) =>
    lead.budget === "Quick Inquiry Pop-up" ||
    lead.brief.startsWith("[PHONE INQUIRY") ||
    lead.email.endsWith("@phone-inquiry.zen10");

  const enquiriesList = leads.filter(isEnquiry);
  const registrationsList = leads.filter((l) => !isEnquiry(l));

  // Filter based on activeTab, searchQuery, and statusFilter
  const currentLeads = leads.filter((lead) => {
    const isQuick = isEnquiry(lead);
    if (activeTab === "ENQUIRIES" && !isQuick) return false;
    if (activeTab === "REGISTRATIONS" && isQuick) return false;

    const matchesSearch =
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.brief.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || lead.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (!isAuthenticated) {
    return (
      <div className="bg-paper text-ink min-h-screen flex items-center justify-center py-20 px-6">
        <div className="max-w-md w-full bg-paper-raised border border-hairline p-8 md:p-10 shadow-lg flex flex-col gap-6">
          <div className="flex justify-between items-center pb-4 border-b border-hairline">
            <span className="text-xs font-mono text-jade uppercase tracking-widest font-semibold">
              ZEN10 STUDIO ADMIN
            </span>
            <Link href="/" className="text-xs font-mono text-ink-3 hover:text-ink">
              ← Home
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="t-d3 text-ink font-medium">Admin Portal Login</h1>
            <p className="t-small text-ink-2">
              Sign in to access quick pop-up inquiries and full project registration briefs.
            </p>
          </div>

          {loginError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-mono">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-mono text-ink-3 uppercase">USERNAME OR EMAIL</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full py-2.5 px-3 bg-paper border border-hairline focus:border-jade outline-none text-sm text-ink font-mono"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-mono text-ink-3 uppercase">PASSWORD</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full py-2.5 px-3 bg-paper border border-hairline focus:border-jade outline-none text-sm text-ink font-mono"
              />
            </div>

            <button
              type="submit"
              className="mt-2 py-3 bg-jade text-paper font-mono text-xs tracking-wider uppercase font-medium hover:bg-jade-hover transition-colors w-full cursor-pointer"
            >
              Sign In to Dashboard →
            </button>
          </form>

          <div className="pt-4 border-t border-hairline text-center">
            <span className="text-[11px] font-mono text-ink-3">
              Credentials: <code className="text-jade font-bold">admin</code> / <code className="text-jade font-bold">admin</code>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-paper text-ink min-h-screen py-12 px-6 md:px-[clamp(1.25rem,4vw,5rem)]">
      <div className="max-w-[1440px] mx-auto w-full flex flex-col gap-10">
        
        {/* Top Navbar */}
        <div className="flex flex-wrap justify-between items-center pb-6 border-b border-hairline gap-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono bg-jade text-paper px-3 py-1 uppercase tracking-widest font-semibold">
              ZEN10 ADMIN
            </span>
            <h1 className="text-xl md:text-2xl font-display font-medium text-ink">
              Studio Dashboard & Client Portal
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => fetchLeads()}
              className="py-2 px-4 border border-hairline bg-paper-raised text-xs font-mono text-ink hover:bg-paper-sunken transition-colors cursor-pointer"
            >
              🔄 Refresh Sync
            </button>
            <button
              onClick={handleLogout}
              className="py-2 px-4 bg-paper-sunken text-xs font-mono text-ink-2 hover:text-ink hover:bg-red-50 hover:text-red-700 transition-colors border border-hairline cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div 
            onClick={() => setActiveTab("ENQUIRIES")}
            className={`border p-6 flex flex-col gap-2 cursor-pointer transition-all ${
              activeTab === "ENQUIRIES" ? "bg-paper-raised border-jade shadow-sm" : "bg-paper border-hairline hover:bg-paper-raised"
            }`}
          >
            <span className="text-xs font-mono text-jade uppercase font-semibold">01 / QUICK ENQUIRIES</span>
            <div className="text-3xl font-display font-semibold text-ink">{enquiriesList.length}</div>
            <span className="text-[11px] font-mono text-ink-3">Pop-up phone inquiries</span>
          </div>

          <div 
            onClick={() => setActiveTab("REGISTRATIONS")}
            className={`border p-6 flex flex-col gap-2 cursor-pointer transition-all ${
              activeTab === "REGISTRATIONS" ? "bg-paper-raised border-jade shadow-sm" : "bg-paper border-hairline hover:bg-paper-raised"
            }`}
          >
            <span className="text-xs font-mono text-jade uppercase font-semibold">02 / PROJECT REGISTRATIONS</span>
            <div className="text-3xl font-display font-semibold text-ink">{registrationsList.length}</div>
            <span className="text-[11px] font-mono text-ink-3">Detailed contact briefs</span>
          </div>

          <div className="bg-paper-raised border border-hairline p-6 flex flex-col gap-2">
            <span className="text-xs font-mono text-ink-3 uppercase">TOTAL CLIENT LEADS</span>
            <div className="text-3xl font-display font-semibold text-jade">{leads.length}</div>
            <span className="text-[11px] font-mono text-ink-3">All active database rows</span>
          </div>

          <div className="bg-paper-raised border border-hairline p-6 flex flex-col gap-2">
            <span className="text-xs font-mono text-ink-3 uppercase">DATABASE ENGINE</span>
            <div className="text-base font-mono font-semibold text-jade mt-1">Neon Postgres Connected</div>
            <span className="text-[11px] font-mono text-ink-3">Live Cloud DB Synchronization</span>
          </div>
        </div>

        {/* SECTION TABS (ENQUIRIES VS REGISTRATIONS) */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("ENQUIRIES")}
              className={`py-3 px-6 text-xs font-mono uppercase tracking-wider font-semibold border transition-all cursor-pointer ${
                activeTab === "ENQUIRIES"
                  ? "bg-jade border-jade text-paper shadow-sm"
                  : "bg-paper-raised border-hairline text-ink-2 hover:bg-paper-sunken"
              }`}
            >
              💬 Section 1: Quick Pop-Up Enquiries ({enquiriesList.length})
            </button>

            <button
              onClick={() => setActiveTab("REGISTRATIONS")}
              className={`py-3 px-6 text-xs font-mono uppercase tracking-wider font-semibold border transition-all cursor-pointer ${
                activeTab === "REGISTRATIONS"
                  ? "bg-jade border-jade text-paper shadow-sm"
                  : "bg-paper-raised border-hairline text-ink-2 hover:bg-paper-sunken"
              }`}
            >
              📋 Section 2: Detailed Registrations ({registrationsList.length})
            </button>

            <button
              onClick={() => setActiveTab("ALL")}
              className={`py-3 px-4 text-xs font-mono uppercase tracking-wider font-medium border transition-all cursor-pointer ${
                activeTab === "ALL"
                  ? "bg-ink border-ink text-paper"
                  : "bg-paper border-hairline text-ink-3 hover:bg-paper-sunken"
              }`}
            >
              All ({leads.length})
            </button>
          </div>

          <div className="text-xs font-mono text-ink-3">
            Showing: <span className="font-semibold text-jade">{activeTab === "ENQUIRIES" ? "Quick Phone Pop-ups" : activeTab === "REGISTRATIONS" ? "Full Contact Briefs" : "All Submissions"}</span>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-paper-raised border border-hairline p-4 md:p-6 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search client name, phone, email, or brief..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="py-2 px-3 bg-paper border border-hairline text-sm font-mono text-ink outline-none focus:border-jade w-full md:w-80"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-ink-3 mr-2">STATUS FILTER:</span>
            {["ALL", "New", "Contacted", "In Progress", "Completed"].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`py-1.5 px-3 border transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-jade border-jade text-paper font-semibold"
                    : "bg-paper border-hairline text-ink-2 hover:bg-paper-sunken"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Client Inquiries & Registrations Table */}
        <div className="bg-paper-raised border border-hairline overflow-hidden shadow-sm">
          {loading ? (
            <div className="py-20 text-center text-sm font-mono text-ink-3">
              Loading entries from Neon DB...
            </div>
          ) : currentLeads.length === 0 ? (
            <div className="py-20 text-center text-sm font-mono text-ink-3">
              No entries found in this section ({activeTab}).
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-hairline bg-paper-sunken text-[11px] font-mono text-ink-3 uppercase">
                    <th className="py-4 px-6 font-semibold">Submission Type</th>
                    <th className="py-4 px-6 font-semibold">Client Name / Contact</th>
                    <th className="py-4 px-6 font-semibold">Budget / Channel</th>
                    <th className="py-4 px-6 font-semibold">Inquiry / Brief Details</th>
                    <th className="py-4 px-6 font-semibold">Submitted Date</th>
                    <th className="py-4 px-6 font-semibold">Status</th>
                    <th className="py-4 px-6 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline text-sm">
                  {currentLeads.map((lead) => {
                    const quick = isEnquiry(lead);
                    return (
                      <tr key={lead.id} className="hover:bg-paper/50 transition-colors">
                        <td className="py-4 px-6 align-top">
                          <span
                            className={`inline-block px-2.5 py-1 text-[11px] font-mono font-semibold uppercase ${
                              quick
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-jade-wash text-jade border border-jade/30"
                            }`}
                          >
                            {quick ? "💬 Quick Enquiry" : "📋 Registration Brief"}
                          </span>
                        </td>

                        <td className="py-4 px-6 align-top max-w-xs">
                          <div className="font-semibold text-ink">{lead.name}</div>
                          {quick ? (
                            <div className="text-xs font-mono text-jade font-bold mt-0.5">
                              📞 {lead.brief.match(/\[PHONE INQUIRY - ([^\]]+)\]/)?.[1] || lead.email.replace("@phone-inquiry.zen10", "")}
                            </div>
                          ) : (
                            <a
                              href={`mailto:${lead.email}`}
                              className="text-xs font-mono text-jade hover:underline block mt-0.5"
                            >
                              {lead.email}
                            </a>
                          )}
                        </td>

                        <td className="py-4 px-6 align-top">
                          <span className="inline-block px-2.5 py-1 text-xs font-mono bg-paper border border-hairline text-ink-2 font-medium">
                            {lead.budget}
                          </span>
                        </td>

                        <td className="py-4 px-6 align-top max-w-md">
                          <p className="text-xs text-ink-2 leading-relaxed line-clamp-3">
                            {lead.brief.replace(/^\[PHONE INQUIRY - [^\]]+\]\s*/, "")}
                          </p>
                        </td>

                        <td className="py-4 px-6 align-top whitespace-nowrap text-xs font-mono text-ink-3">
                          {new Date(lead.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>

                        <td className="py-4 px-6 align-top">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead.id, e.target.value as Lead["status"])}
                            className={`text-xs font-mono py-1.5 px-2 border outline-none cursor-pointer ${
                              lead.status === "New"
                                ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold"
                                : lead.status === "In Progress"
                                ? "bg-amber-50 border-amber-300 text-amber-800 font-medium"
                                : lead.status === "Contacted"
                                ? "bg-blue-50 border-blue-300 text-blue-800"
                                : "bg-gray-100 border-gray-300 text-gray-700"
                            }`}
                          >
                            <option value="New">🟢 New</option>
                            <option value="Contacted">🔵 Contacted</option>
                            <option value="In Progress">🟠 In Progress</option>
                            <option value="Completed">⚪ Completed</option>
                          </select>
                        </td>

                        <td className="py-4 px-6 align-top text-right whitespace-nowrap">
                          <button
                            onClick={() => handleDeleteLead(lead.id)}
                            className="text-xs font-mono text-red-600 hover:text-red-800 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
