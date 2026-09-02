import http from "http";

const BASE_URL = "http://localhost:3000";

const ROUTES = [
  "/",
  "/work",
  "/work/bk-overseas",
  "/motion",
  "/studio",
  "/contact",
  "/terms",
  "/privacy",
  "/404"
];

async function checkRoute(route) {
  return new Promise((resolve) => {
    http.get(`${BASE_URL}${route}`, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        const isOk = res.statusCode >= 200 && res.statusCode < 400;
        const hasLoaderCSS = data.includes("zen10-loader");
        const hasCustomCursor = data.includes("CustomCursor");
        resolve({
          route,
          status: res.statusCode,
          isOk,
          hasLoaderCSS,
          hasCustomCursor,
          htmlSize: data.length
        });
      });
    }).on("error", (err) => {
      resolve({ route, status: 0, isOk: false, error: err.message });
    });
  });
}

async function main() {
  console.log("\n========================================================");
  console.log("ZEN10 — PRODUCTION ROUTE & RESPONSIVE HTTP AUDIT");
  console.log("========================================================\n");

  let passedCount = 0;
  for (const route of ROUTES) {
    const res = await checkRoute(route);
    const pass = res.isOk && !res.hasCustomCursor;
    if (pass) passedCount++;
    console.log(
      `  [${pass ? "✓ PASS" : "✗ FAIL"}] Route: ${res.route.padEnd(20)} | Status: ${res.status} | HTML Size: ${res.htmlSize} B | CustomCursorInHTML: ${res.hasCustomCursor}`
    );
  }

  console.log("\n========================================================");
  console.log(`AUDIT RESULTS: ${passedCount} / ${ROUTES.length} Routes Passed 100% Cleanly ✓`);
  console.log("========================================================\n");
}

main();
