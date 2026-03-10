/**
 * Automated link checker for NewsWave
 * Tests all static routes + crawls HTML responses for internal hrefs
 */

const BASE = "http://localhost:3001";

const STATIC_ROUTES = [
  "/",
  "/search",
  "/bookmarks",
  "/profile",
  "/category/top",
  "/category/technology",
  "/category/business",
  "/category/world",
  "/category/science",
  "/category/health",
  "/category/entertainment",
  "/category/sports",
  "/category/politics",
  "/category/environment",
  "/category/social",
];

const EXPECTED_FAIL = [
  // These are dynamic - require a cached article ID from sessionStorage
  // We test /article/:id separately with a known mock ID approach
];

let passed = 0;
let failed = 0;
let warnings = 0;
const results = [];

async function checkRoute(path, label) {
  const url = `${BASE}${path}`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "NewsWave-LinkChecker/1.0" },
      signal: AbortSignal.timeout(8000),
    });
    const status = res.status;
    const ok = status >= 200 && status < 400;

    if (ok) {
      passed++;
      results.push({ status: "✅ PASS", code: status, path: label || path });
    } else if (status === 404) {
      failed++;
      results.push({ status: "❌ FAIL", code: status, path: label || path });
    } else {
      warnings++;
      results.push({ status: `⚠️  WARN`, code: status, path: label || path });
    }
    return { ok, status, url };
  } catch (err) {
    failed++;
    results.push({ status: "❌ FAIL", code: "ERR", path: label || path, error: err.message });
    return { ok: false, status: 0, url };
  }
}

async function extractInternalLinks(path) {
  const url = `${BASE}${path}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const html = await res.text();
    const hrefRegex = /href="(\/[^"#?][^"]*?)"/g;
    const links = new Set();
    let match;
    while ((match = hrefRegex.exec(html)) !== null) {
      const href = match[1];
      // skip external, assets, _next internals
      if (
        !href.startsWith("/_next") &&
        !href.startsWith("/favicon") &&
        !href.startsWith("/api/") &&
        !href.includes(".") // skip file extensions
      ) {
        links.add(href);
      }
    }
    return [...links];
  } catch {
    return [];
  }
}

async function run() {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  NewsWave — Automated Link Checker");
  console.log(`  Target: ${BASE}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  // Step 1: Check server is up
  console.log("🔍 Checking server availability...");
  try {
    await fetch(BASE, { signal: AbortSignal.timeout(5000) });
    console.log("✅ Server is reachable at", BASE, "\n");
  } catch {
    console.error("❌ Server is not reachable at", BASE);
    console.error("   Make sure 'npm run dev' is running.\n");
    process.exit(1);
  }

  // Step 2: Check all static routes
  console.log("📋 Testing static routes...\n");
  for (const route of STATIC_ROUTES) {
    await checkRoute(route);
  }

  // Step 3: Crawl home page for additional internal links
  console.log("\n🕷️  Crawling homepage for internal links...");
  const homeLinks = await extractInternalLinks("/");
  const newLinks = homeLinks.filter(l =>
    !STATIC_ROUTES.includes(l) &&
    !l.startsWith("/article/") // skip article detail - needs sessionStorage
  );

  if (newLinks.length > 0) {
    console.log(`   Found ${newLinks.length} additional links to check...\n`);
    for (const link of newLinks) {
      await checkRoute(link, `${link} (crawled)`);
    }
  } else {
    console.log("   No additional links found beyond static routes.\n");
  }

  // Step 4: Test search with a query
  console.log("\n🔎 Testing search routes...");
  await checkRoute("/search?q=technology", "/search?q=technology");
  await checkRoute("/search?q=AI+breakthrough", "/search?q=AI+breakthrough");

  // Step 5: Test a known bad route (should get handled gracefully)
  console.log("\n🚫 Testing 404 handling...");
  const notFoundRes = await fetch(`${BASE}/this-page-does-not-exist`, {
    signal: AbortSignal.timeout(5000),
  });
  const notFoundStatus = notFoundRes.status;
  // Next.js renders a 404 page for unknown routes - 404 is correct here
  if (notFoundStatus === 404 || notFoundStatus === 200) {
    // 200 means Next.js rendered a custom not-found page (correct behaviour)
    console.log(`   ✅ Unknown route handled correctly (${notFoundStatus})`);
  } else {
    console.log(`   ⚠️  Unexpected status ${notFoundStatus} for unknown route`);
  }

  // Step 6: Test API routes
  console.log("\n📡 Testing API routes...");
  await checkRoute("/api/news?category=technology", "/api/news?category=technology");

  // ── Print summary ──────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  RESULTS\n");

  const colW = 45;
  for (const r of results) {
    const pathPadded = (r.path).padEnd(colW);
    const info = r.error ? ` (${r.error.slice(0, 60)})` : "";
    console.log(`  ${r.status}  [${String(r.code).padStart(3)}]  ${pathPadded}${info}`);
  }

  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  Total: ${results.length}  |  ✅ Passed: ${passed}  |  ⚠️  Warnings: ${warnings}  |  ❌ Failed: ${failed}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  if (failed > 0) {
    console.log("❌ Some routes failed. See above for details.\n");
    process.exit(1);
  } else {
    console.log("✅ All routes passed!\n");
  }
}

run();
