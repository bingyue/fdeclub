/** Read-only checks against a local preview; does not access production databases. */
import { chromium } from "@playwright/test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const [key, base, origin, mode = "preview"] = process.argv.slice(2);
if (
  !["club", "talent"].includes(key) ||
  !["127.0.0.1", "localhost"].includes(new URL(base).hostname)
)
  throw new Error(
    "Usage: node scripts/verify-ecosystem.mjs club|talent http://127.0.0.1:PORT CANONICAL_ORIGIN preview|production",
  );
const manifest = JSON.parse(
  await readFile(new URL("../ecosystem/brand.json", import.meta.url), "utf8"),
);
const site = manifest.sites[key];
const output = new URL(
  `../docs/ecosystem-verification/${key}-${mode}.json`,
  import.meta.url,
);
const report = {
  site: key,
  mode,
  base,
  origin,
  checkedAt: new Date().toISOString(),
  pages: [],
  discovery: {},
  mobile: [],
  userAgents: [],
  errors: [],
};
const check = (ok, message) => {
  if (!ok) report.errors.push(message);
};
const normalize = (value) => value?.replace(/\/$/, "");
const routes =
  key === "club"
    ? [
        "/",
        "/about",
        "/ecosystem",
        "/book",
        "/membership",
        "/experts",
        "/events",
        "/cities/beijing",
      ]
    : [
        "/",
        "/about",
        "/ecosystem",
        "/knowledge",
        "/knowledge/what-is-fde",
        "/courses/fde-bootcamp",
        "/jobs",
        "/talents",
        "/frontline/business-first-ai-pilot",
        "/roadmap",
      ];
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  for (const route of routes) {
    const response = await page.goto(base + route, {
      waitUntil: "load",
      timeout: 90000,
    });
    const result = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const h1 = q("h1");
      const scripts = [
        ...document.querySelectorAll('script[type="application/ld+json"]'),
      ];
      const graphs = scripts.map((s) => JSON.parse(s.textContent));
      return {
        title: document.title,
        description: q('meta[name="description"]')?.content,
        robots: [...document.querySelectorAll('meta[name="robots"]')].map(
          (m) => m.content,
        ),
        h1: [...document.querySelectorAll("h1")].map((n) => n.textContent),
        h1Visible:
          !!h1 &&
          !!h1.getClientRects().length &&
          getComputedStyle(h1).visibility !== "hidden",
        canonicals: [...document.querySelectorAll('link[rel="canonical"]')].map(
          (l) => l.href,
        ),
        bodyText: q("main")?.innerText || "",
        schemaTypes: graphs.flatMap((g) =>
          (g["@graph"] || [g]).map((n) => n["@type"]),
        ),
        footerLinks: [...document.querySelectorAll("footer a")].map(
          (a) => a.href,
        ),
        matrixLinks: [
          ...document.querySelectorAll("[data-ecosystem-matrix] a"),
        ].map((a) => a.href),
      };
    });
    check(response.status() === 200, `${route}: HTTP ${response.status()}`);
    check(
      result.title?.length > 3 && result.description?.length > 15,
      `${route}: missing metadata`,
    );
    check(
      result.h1.length === 1 && result.h1Visible,
      `${route}: H1 is missing, duplicated or hidden without JS`,
    );
    check(
      result.bodyText.length > 100,
      `${route}: server HTML lacks readable content`,
    );
    check(
      result.canonicals.length === 1 &&
        normalize(result.canonicals[0]) === normalize(origin + route),
      `${route}: wrong Canonical ${result.canonicals}`,
    );
    check(
      mode === "production"
        ? result.robots.every((r) => !r.includes("noindex"))
        : result.robots.some((r) => r.includes("noindex")),
      `${route}: incorrect indexing policy`,
    );
    for (const type of [
      "Organization",
      "Person",
      "Brand",
      "WebSite",
      "Book",
      "Dataset",
    ])
      check(result.schemaTypes.includes(type), `${route}: missing ${type}`);
    for (const linked of Object.values(manifest.sites)) {
      check(
        result.footerLinks.some((l) => normalize(l) === linked.url),
        `${route}: Footer lacks ${linked.domain}`,
      );
      if (route === "/" || route === "/ecosystem")
        check(
          result.matrixLinks.some((l) => normalize(l) === linked.url),
          `${route}: matrix lacks ${linked.domain}`,
        );
    }
    if (route === "/ecosystem") {
      check(
        result.schemaTypes.includes("Article"),
        `${route}: missing Article`,
      );
      for (const guide of site.guide)
        check(
          result.bodyText.includes(guide.text),
          `${route}: missing original guide`,
        );
      for (const metric of manifest.impact.metrics)
        check(
          result.bodyText.includes(metric.display),
          `${route}: missing ${metric.key}`,
        );
      check(
        result.bodyText.includes(manifest.impact.asOf),
        `${route}: missing statistics date`,
      );
    }
    delete result.bodyText;
    report.pages.push({ route, status: response.status(), ...result });
  }
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ["/", "/ecosystem"]) {
      await page.goto(base + route, { waitUntil: "load" });
      const size = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      report.mobile.push({ route, width, ...size });
      check(
        size.scroll <= size.client + 1,
        `${route}: horizontal overflow at ${width}px (${size.scroll})`,
      );
    }
  }
  await context.close();

  const agents = [
    "Googlebot",
    "bingbot",
    "Baiduspider",
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "PerplexityBot",
    "Google-Extended",
  ];
  for (const userAgent of agents) {
    const response = await fetch(base + "/ecosystem", {
      headers: { "User-Agent": userAgent },
    });
    const html = await response.text();
    const readable = html.includes(site.guide[0].text);
    report.userAgents.push({ userAgent, status: response.status, readable });
    check(
      response.status === 200 && readable,
      `${userAgent}: public content unavailable`,
    );
  }
  for (const route of [
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/.well-known/fde-ecosystem.json",
  ]) {
    const response = await fetch(base + route);
    const body = await response.text();
    report.discovery[route] = {
      status: response.status,
      contentType: response.headers.get("content-type"),
      body,
    };
    check(response.status === 200, `${route}: HTTP ${response.status}`);
  }
  const robots = report.discovery["/robots.txt"].body;
  const sitemap = report.discovery["/sitemap.xml"].body;
  const llms = report.discovery["/llms.txt"].body;
  check(
    llms.startsWith(`# ${site.name}`) && llms.includes(site.role),
    "llms.txt: incorrect brand",
  );
  check(
    report.discovery["/llms.txt"].contentType.includes("text/plain"),
    "llms.txt: wrong content type",
  );
  check(
    JSON.parse(report.discovery["/.well-known/fde-ecosystem.json"].body)
      .revision === manifest.revision,
    "public manifest out of sync",
  );
  if (mode === "production") {
    check(
      robots.includes("Allow: /") &&
        robots.includes(`Sitemap: ${origin}/sitemap.xml`),
      "production robots must allow discovery",
    );
    const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) =>
      m[1].replaceAll("&amp;", "&"),
    );
    check(
      urls.length > 10 && urls.includes(origin + "/ecosystem"),
      "incomplete production sitemap",
    );
    check(new Set(urls).size === urls.length, "duplicate sitemap URLs");
    report.sitemapRoutes = [];
    // Limit concurrency and verify every published sitemap URL using local HTTP.
    for (let i = 0; i < urls.length; i += 4) {
      await Promise.all(
        urls.slice(i, i + 4).map(async (url) => {
          check(
            url.startsWith(origin + "/") || url === origin,
            `foreign sitemap URL: ${url}`,
          );
          const response = await fetch(base + new URL(url).pathname);
          const html = await response.text();
          const canonical = html.match(
            /<link[^>]*rel="canonical"[^>]*href="([^"]+)"/,
          )?.[1];
          const noindex =
            /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html);
          report.sitemapRoutes.push({
            url,
            status: response.status,
            canonical,
            noindex,
          });
          check(
            response.status === 200 &&
              !noindex &&
              normalize(canonical) === normalize(url),
            `sitemap target invalid: ${url} (${response.status}, ${canonical}, noindex=${noindex})`,
          );
        }),
      );
    }
  } else {
    check(
      robots.includes("Disallow: /\n") && !robots.includes("Sitemap:"),
      "preview robots exposes indexing",
    );
    check(!sitemap.includes("<loc>"), "preview sitemap must be empty");
  }
  const missing = await fetch(base + "/ecosystem-route-that-does-not-exist");
  check(
    missing.status === 404,
    `unknown route must be 404 (got ${missing.status})`,
  );
  const privatePage = key === "club" ? "/admin" : "/auth";
  const privateResponse = await fetch(base + privatePage);
  const privateHtml = await privateResponse.text();
  report.privatePage = {
    route: privatePage,
    status: privateResponse.status,
    noindex: /<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(
      privateHtml,
    ),
  };
  check(report.privatePage.noindex, `${privatePage}: missing noindex`);
} finally {
  await browser.close();
  await mkdir(path.dirname(output.pathname), { recursive: true });
  await writeFile(output, JSON.stringify(report, null, 2) + "\n");
}
console.log(
  JSON.stringify(
    {
      site: key,
      mode,
      pages: report.pages.length,
      sitemap: report.sitemapRoutes?.length,
      errors: report.errors,
      report: output.pathname,
    },
    null,
    2,
  ),
);
if (report.errors.length) process.exitCode = 1;
