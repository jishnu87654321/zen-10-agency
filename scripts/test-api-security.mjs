// scripts/test-api-security.mjs
import http from "http";

const BASE_URL = process.env.TEST_URL || "http://127.0.0.1:3000";

async function makeRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const method = options.method || "GET";
  const headers = options.headers || {};
  const body = options.body ? JSON.stringify(options.body) : null;

  if (body) {
    headers["Content-Type"] = "application/json";
    headers["Content-Length"] = Buffer.byteLength(body);
  }

  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, headers }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {
          // not JSON
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: json || data,
        });
      });
    });

    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

async function runSecurityAuditTests() {
  console.log("=================================================");
  console.log("🔒 ZEN10.IN API SECURITY & RATE LIMITING TEST");
  console.log(`Target: ${BASE_URL}`);
  console.log("=================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, title, details = "") {
    if (condition) {
      console.log(`✅ PASS: ${title}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${title}`);
      if (details) console.error(`   Details: ${details}`);
      failed++;
    }
  }

  // 1. Security Headers on Root Page
  console.log("--- 1. Security Headers Verification ---");
  const rootRes = await makeRequest("/");
  assert(
    rootRes.headers["content-security-policy"] &&
      rootRes.headers["content-security-policy"].includes("default-src 'self'"),
    "Content-Security-Policy (CSP) header is present and configured",
    rootRes.headers["content-security-policy"]
  );
  assert(
    rootRes.headers["strict-transport-security"] !== undefined,
    "Strict-Transport-Security (HSTS) header is present",
    rootRes.headers["strict-transport-security"]
  );
  assert(
    rootRes.headers["x-content-type-options"] === "nosniff",
    "X-Content-Type-Options: nosniff is present"
  );
  assert(
    rootRes.headers["x-frame-options"] === "SAMEORIGIN",
    "X-Frame-Options: SAMEORIGIN is present"
  );
  assert(
    rootRes.headers["referrer-policy"] === "strict-origin-when-cross-origin",
    "Referrer-Policy: strict-origin-when-cross-origin is present"
  );
  assert(
    rootRes.headers["permissions-policy"] !== undefined,
    "Permissions-Policy is present",
    rootRes.headers["permissions-policy"]
  );

  // 2. Authentication Enforcement on Protected Endpoints
  console.log("\n--- 2. Admin & Leads Endpoint Authentication ---");
  const unauthGet = await makeRequest("/api/leads");
  assert(
    unauthGet.status === 401,
    "GET /api/leads without auth returns 401 Unauthorized",
    `Status: ${unauthGet.status}`
  );

  const unauthPatch = await makeRequest("/api/leads", {
    method: "PATCH",
    body: { id: "test", status: "Completed" },
  });
  assert(
    unauthPatch.status === 401,
    "PATCH /api/leads without auth returns 401 Unauthorized",
    `Status: ${unauthPatch.status}`
  );

  const unauthDelete = await makeRequest("/api/leads?id=test", {
    method: "DELETE",
  });
  assert(
    unauthDelete.status === 401,
    "DELETE /api/leads without auth returns 401 Unauthorized",
    `Status: ${unauthDelete.status}`
  );

  // 3. Admin Authentication Flow
  console.log("\n--- 3. Admin Authentication API Flow ---");
  const badLogin = await makeRequest("/api/admin/auth", {
    method: "POST",
    body: { username: "admin", password: "wrongpassword123" },
  });
  assert(
    badLogin.status === 401,
    "POST /api/admin/auth with invalid password returns 401",
    `Status: ${badLogin.status}`
  );

  const goodLogin = await makeRequest("/api/admin/auth", {
    method: "POST",
    body: { username: "admin", password: "admin" },
  });
  assert(
    goodLogin.status === 200 && goodLogin.body.success && goodLogin.body.token,
    "POST /api/admin/auth with valid credentials returns 200 & admin token",
    JSON.stringify(goodLogin.body)
  );

  const adminToken = goodLogin.body.token;
  const authGet = await makeRequest("/api/leads", {
    headers: { "x-admin-key": adminToken },
  });
  assert(
    authGet.status === 200 && authGet.body.success,
    "GET /api/leads with valid x-admin-key returns 200 and lead data",
    `Status: ${authGet.status}`
  );

  // 4. Input Validation & Sanitization on Contact Form
  console.log("\n--- 4. Contact Form Input Validation ---");
  const emptyPost = await makeRequest("/api/leads", {
    method: "POST",
    body: {},
  });
  assert(
    emptyPost.status === 400,
    "POST /api/leads with empty body returns 400 Bad Request",
    `Status: ${emptyPost.status}`
  );

  const invalidEmailPost = await makeRequest("/api/leads", {
    method: "POST",
    body: { name: "Test User", email: "not-an-email", brief: "Hello" },
  });
  assert(
    invalidEmailPost.status === 400,
    "POST /api/leads with malformed email returns 400 Bad Request",
    `Status: ${invalidEmailPost.status}`
  );

  // 5. Rate Limiting Abuse Scenario
  console.log("\n--- 5. Rate Limiting Abuse Flooding Scenario ---");
  const simulatedIp = "192.0.2.42";
  let rateLimitHit = false;
  let retryAfterHeader = null;

  console.log("Sending rapid consecutive submissions to test throttling threshold (limit: 5 submissions)...");
  for (let i = 1; i <= 8; i++) {
    const res = await makeRequest("/api/leads", {
      method: "POST",
      headers: { "x-forwarded-for": simulatedIp },
      body: {
        name: `Flood Tester ${i}`,
        email: `tester${i}@example.com`,
        brief: "Automated rate limiting verification brief",
        budget: "Quick Inquiry Pop-up",
      },
    });

    if (res.status === 429) {
      rateLimitHit = true;
      retryAfterHeader = res.headers["retry-after"];
      console.log(`  Attempt #${i}: [429 Too Many Requests] Triggered successfully. (Retry-After: ${retryAfterHeader}s)`);
    } else if (res.status === 201) {
      console.log(`  Attempt #${i}: [201 Created] Accepted.`);
    } else {
      console.log(`  Attempt #${i}: Status ${res.status}`);
    }
  }

  assert(
    rateLimitHit,
    "Rate limiter triggered HTTP 429 Too Many Requests under abuse",
    `Rate limit hit: ${rateLimitHit}`
  );
  assert(
    retryAfterHeader !== null,
    "Rate limiter returned Retry-After header",
    `Retry-After: ${retryAfterHeader}`
  );

  console.log("\n=================================================");
  console.log(`📊 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("=================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runSecurityAuditTests().catch((err) => {
  console.error("Test execution error:", err);
  process.exit(1);
});
