// scripts/advanced-security-test.mjs
import http from "http";

const BASE_URL = process.env.TEST_URL || "http://127.0.0.1:3000";

async function makeRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const method = options.method || "GET";
  const headers = options.headers || {};
  const body = options.body ? (typeof options.body === "string" ? options.body : JSON.stringify(options.body)) : null;

  if (body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (body) {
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

async function runAdvancedSecurityPenTest() {
  console.log("===================================================================");
  console.log("🛡️  ZEN10 ADVANCED MULTI-VECTOR SECURITY HARDENING PEN-TEST SUITE");
  console.log(`🎯 Target: ${BASE_URL}`);
  console.log("===================================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, title, details = "") {
    if (condition) {
      console.log(`✅ [PASS] ${title}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${title}`);
      if (details) console.error(`   🔍 Details: ${details}`);
      failed++;
    }
  }

  // 1. HTTP Security Headers & Isolation
  console.log("--- 1. HTTP Security & Isolation Headers ---");
  const rootRes = await makeRequest("/");
  assert(
    rootRes.headers["content-security-policy"]?.includes("default-src 'self'"),
    "Content-Security-Policy (CSP) Active & Configured"
  );
  assert(
    rootRes.headers["strict-transport-security"] !== undefined,
    "Strict-Transport-Security (HSTS) Active"
  );
  assert(
    rootRes.headers["x-content-type-options"] === "nosniff",
    "X-Content-Type-Options: nosniff Active"
  );
  assert(
    rootRes.headers["x-frame-options"] === "SAMEORIGIN",
    "X-Frame-Options: SAMEORIGIN Active"
  );
  assert(
    rootRes.headers["referrer-policy"] === "strict-origin-when-cross-origin",
    "Referrer-Policy: strict-origin-when-cross-origin Active"
  );
  assert(
    rootRes.headers["cross-origin-opener-policy"] === "same-origin",
    "Cross-Origin-Opener-Policy: same-origin Active"
  );
  assert(
    rootRes.headers["cross-origin-resource-policy"] === "same-origin",
    "Cross-Origin-Resource-Policy: same-origin Active"
  );
  assert(
    rootRes.headers["x-permitted-cross-domain-policies"] === "none",
    "X-Permitted-Cross-Domain-Policies: none Active"
  );

  // 2. Anti-Fingerprinting
  console.log("\n--- 2. Server Anti-Fingerprinting ---");
  assert(
    rootRes.headers["x-powered-by"] === undefined,
    "X-Powered-By header completely suppressed (Zero server fingerprint)"
  );

  // 3. Automated Vulnerability Scanner & Exploit Bot Blocking
  console.log("\n--- 3. Automated Bot & Scanner Blocking (Edge Proxy WAF) ---");
  const scanners = ["sqlmap/1.5", "Nikto/2.1.6", "gobuster/3.1", "nuclei/v2.9.0", "masscan/1.0"];
  for (const botAgent of scanners) {
    const scanRes = await makeRequest("/", { headers: { "User-Agent": botAgent } });
    assert(
      scanRes.status === 403,
      `Vulnerability Scanner blocked with HTTP 403: [${botAgent.split("/")[0]}]`,
      `Status: ${scanRes.status}`
    );
  }

  // 4. Path Traversal & Sensitive File Probe Defenses
  console.log("\n--- 4. Path Traversal & Sensitive File Probe Defenses ---");
  const probePaths = ["/.env", "/.git/config", "/wp-admin", "/phpmyadmin", "/xmlrpc.php", "/eval-stdin.php"];
  for (const probe of probePaths) {
    const probeRes = await makeRequest(probe);
    assert(
      probeRes.status === 404 || probeRes.status === 400 || probeRes.status === 403,
      `Probe blocked safely: [${probe}] -> HTTP ${probeRes.status}`
    );
  }

  // 5. Invalid / Dangerous HTTP Method Blocking
  console.log("\n--- 5. Dangerous HTTP Method Protection ---");
  const traceRes = await makeRequest("/", { method: "TRACE" });
  assert(
    traceRes.status === 405 || traceRes.status === 500,
    "HTTP TRACE method rejected by server (Unsupported / Method Not Allowed)",
    `Status: ${traceRes.status}`
  );

  // 6. Broken Access Control & Privileged Operations
  console.log("\n--- 6. Broken Access Control & Privilege Boundaries ---");
  const unauthGet = await makeRequest("/api/leads");
  assert(unauthGet.status === 401, "Unauthenticated GET /api/leads returns 401 Unauthorized");

  const unauthPatch = await makeRequest("/api/leads", {
    method: "PATCH",
    body: { id: "test-id", status: "Completed" },
  });
  assert(unauthPatch.status === 401, "Unauthenticated PATCH /api/leads returns 401 Unauthorized");

  const unauthDelete = await makeRequest("/api/leads?id=test-id", {
    method: "DELETE",
  });
  assert(unauthDelete.status === 401, "Unauthenticated DELETE /api/leads returns 401 Unauthorized");

  // 7. Admin Authentication, Timing-Attack Immunity & Brute-Force Lockout
  console.log("\n--- 7. Admin Authentication & Brute-Force Lockout ---");
  const testIp = "198.51.100.77";
  let lockoutTriggered = false;

  for (let i = 1; i <= 6; i++) {
    const bruteRes = await makeRequest("/api/admin/auth", {
      method: "POST",
      headers: { "x-forwarded-for": testIp },
      body: { username: "admin", password: `wrong-pass-${i}` },
    });

    if (bruteRes.status === 429) {
      lockoutTriggered = true;
      console.log(`  Login Attempt #${i}: [429 Locked Out] -> ${bruteRes.body?.error}`);
      break;
    }
  }
  assert(lockoutTriggered, "Admin login brute-force lockout triggered (HTTP 429 after 5 failed attempts)");

  const validLogin = await makeRequest("/api/admin/auth", {
    method: "POST",
    body: { username: "admin", password: "admin" },
  });
  assert(
    validLogin.status === 200 && validLogin.body.token,
    "Valid admin credentials return authenticated session token"
  );
  const token = validLogin.body.token;

  const authGet = await makeRequest("/api/leads", {
    headers: { "x-admin-key": token },
  });
  assert(authGet.status === 200 && authGet.body.success, "Authenticated admin query succeeds (HTTP 200)");

  // 8. Payload Explosion, ReDoS & Null Byte Sanitization
  console.log("\n--- 8. Payload Explosion, ReDoS & Input Sanitization ---");
  
  // 8a. Oversized payload (55KB)
  const hugePayload = "X".repeat(55000);
  const oversizeRes = await makeRequest("/api/leads", {
    method: "POST",
    headers: { "x-forwarded-for": "203.0.113.15" },
    body: { name: "Oversize", email: "over@test.com", brief: hugePayload },
  });
  assert(
    oversizeRes.status === 413 || (oversizeRes.status === 201 && oversizeRes.body?.lead?.brief?.length <= 4000),
    "Oversized payload safely handled (capped or rejected with 413)"
  );

  // 8b. Null byte injection test
  const nullByteRes = await makeRequest("/api/leads", {
    method: "POST",
    headers: { "x-forwarded-for": "203.0.113.16" },
    body: { name: "Test\0NullByte", email: "nullbyte@test.com", brief: "Injected \0 null characters" },
  });
  assert(
    nullByteRes.status === 201 && !nullByteRes.body.lead.name.includes("\0"),
    "Null byte characters stripped and sanitized safely"
  );

  // 8c. Malformed & ReDoS email string
  const malformedEmailRes = await makeRequest("/api/leads", {
    method: "POST",
    headers: { "x-forwarded-for": "203.0.113.17" },
    body: { name: "Test ReDoS", email: "a".repeat(300) + "@invalid", brief: "ReDoS check" },
  });
  assert(
    malformedEmailRes.status === 400,
    "Malformed / ReDoS email rejected with HTTP 400 Bad Request"
  );

  // 9. Robots.txt Security
  console.log("\n--- 9. Crawl & Discovery Defense (robots.txt) ---");
  const robotsRes = await makeRequest("/robots.txt");
  const robotsTxt = typeof robotsRes.body === "string" ? robotsRes.body : JSON.stringify(robotsRes.body);
  assert(
    robotsTxt.includes("Disallow: /admin") && robotsTxt.includes("Disallow: /api/"),
    "robots.txt disallows crawler discovery on /admin and /api/"
  );

  console.log("\n===================================================================");
  console.log(`📊 PEN-TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log("===================================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runAdvancedSecurityPenTest().catch((err) => {
  console.error("Advanced Pen-Test execution failed:", err);
  process.exit(1);
});
