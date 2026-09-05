// scripts/load-test.mjs
import http from "http";

const TARGET_URL = process.env.LOAD_TEST_URL || "http://127.0.0.1:3000/";
const parsedUrl = new URL(TARGET_URL);

const httpAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 2000,
  maxFreeSockets: 500,
  timeout: 10000,
});

// Configurable load stages (ramp up -> sustain -> ramp down)
const STAGES = [
  { name: "Stage 1: Ramp 100", concurrency: 100, requests: 500 },
  { name: "Stage 2: Ramp 500", concurrency: 500, requests: 2000 },
  { name: "Stage 3: Sustain 1000", concurrency: 1000, requests: 3000 },
];

function sendSingleRequest() {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === "https:" ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search,
      method: "GET",
      agent: httpAgent,
      headers: {
        "User-Agent": "ZEN10-LoadTester/1.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    };

    const req = http.request(options, (res) => {
      let bytes = 0;
      res.on("data", (chunk) => {
        bytes += chunk.length;
      });
      res.on("end", () => {
        const end = process.hrtime.bigint();
        const durationMs = Number(end - start) / 1e6;
        resolve({
          status: res.statusCode,
          durationMs,
          bytes,
          success: res.statusCode >= 200 && res.statusCode < 400,
        });
      });
    });

    req.on("error", (err) => {
      const end = process.hrtime.bigint();
      const durationMs = Number(end - start) / 1e6;
      resolve({
        status: 0,
        durationMs,
        bytes: 0,
        success: false,
        error: err.message,
      });
    });

    req.end();
  });
}

async function runConcurrencyPool(totalRequests, concurrency, delayMs = 10) {
  const results = [];
  let currentIndex = 0;

  async function worker() {
    while (currentIndex < totalRequests) {
      currentIndex++;
      const res = await sendSingleRequest();
      results.push(res);
      if (delayMs > 0) {
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);
  return results;
}

function calculatePercentile(latencies, percentile) {
  if (latencies.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * latencies.length) - 1;
  return latencies[Math.max(0, Math.min(index, latencies.length - 1))];
}

async function runLoadBenchmark() {
  console.log("=========================================================");
  console.log("🚀 ZEN10.IN LOAD & CONCURRENCY BENCHMARK SUITE");
  console.log(`Target URL: ${TARGET_URL}`);
  console.log("=========================================================\n");

  for (const stage of STAGES) {
    console.log(`⏳ Starting ${stage.name} (${stage.concurrency} concurrent workers, ${stage.requests} requests)...`);
    const stageStart = Date.now();
    const results = await runConcurrencyPool(stage.requests, stage.concurrency);
    const stageDurationSec = (Date.now() - stageStart) / 1000;

    const latencies = results.map((r) => r.durationMs).sort((a, b) => a - b);
    const successful = results.filter((r) => r.success).length;
    const failed = results.length - successful;
    const errorRate = ((failed / results.length) * 100).toFixed(2);
    const throughput = (results.length / stageDurationSec).toFixed(1);

    const p50 = calculatePercentile(latencies, 50).toFixed(1);
    const p90 = calculatePercentile(latencies, 90).toFixed(1);
    const p95 = calculatePercentile(latencies, 95).toFixed(1);
    const p99 = calculatePercentile(latencies, 99).toFixed(1);
    const min = latencies[0]?.toFixed(1) || 0;
    const max = latencies[latencies.length - 1]?.toFixed(1) || 0;

    console.log(`\n📈 Results for ${stage.name}:`);
    console.log(`   • Total Requests:  ${results.length}`);
    console.log(`   • Duration:        ${stageDurationSec.toFixed(2)}s`);
    console.log(`   • Throughput:      ${throughput} req/s`);
    console.log(`   • Success Rate:    ${((successful / results.length) * 100).toFixed(1)}% (${failed} errors / ${errorRate}%)`);
    console.log(`   • Latency Min:     ${min}ms`);
    console.log(`   • Latency p50:     ${p50}ms`);
    console.log(`   • Latency p90:     ${p90}ms`);
    console.log(`   • Latency p95:     ${p95}ms`);
    console.log(`   • Latency p99:     ${p99}ms`);
    console.log(`   • Latency Max:     ${max}ms`);

    const p95Pass = parseFloat(p95) < 800;
    const errPass = parseFloat(errorRate) < 1.0;
    console.log(`   • SLO Status:      p95 < 800ms: ${p95Pass ? "✅ PASS" : "⚠️ FAIL"} | Error < 1%: ${errPass ? "✅ PASS" : "⚠️ FAIL"}\n`);
  }

  console.log("=========================================================");
  console.log("🎯 LOAD TEST SUITE COMPLETE");
  console.log("=========================================================");
}

runLoadBenchmark().catch((err) => {
  console.error("Load test error:", err);
  process.exit(1);
});
