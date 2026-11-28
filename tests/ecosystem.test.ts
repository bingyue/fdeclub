import { afterEach, expect, it, vi } from "vitest";
import {
  brandGraph,
  bookId,
  ecosystem,
  founderId,
  isIndexable,
  llmsText,
  organizationId,
  serializeSchema,
  sites,
} from "../src/lib/ecosystem";

afterEach(() => vi.unstubAllEnvs());

it("links four distinct websites to one community and one publication", () => {
  const graph = brandGraph()["@graph"];
  expect(new Set(graph.map((node) => node["@id"])).size).toBe(graph.length);
  const websites = graph.filter((node) => node["@type"] === "WebSite");
  expect(websites).toHaveLength(4);
  for (const website of websites)
    expect(website).toMatchObject({ publisher: { "@id": organizationId } });
  expect(graph.find((node) => node["@id"] === bookId)).toMatchObject({
    author: { "@id": founderId },
    isbn: "9787302729556",
  });
  expect(graph.find((node) => node["@id"] === organizationId)).toMatchObject({
    founder: { "@id": founderId },
  });
});

it("keeps shared metrics dated and scoped to the community rather than individual sites", () => {
  expect(ecosystem.impact.asOf).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(ecosystem.impact.scope).toContain("非任一单站");
  expect(ecosystem.impact.metrics).toHaveLength(5);
  expect(new Set(ecosystem.impact.metrics.map((item) => item.key)).size).toBe(
    5,
  );
  expect(
    ecosystem.impact.metrics.every(
      (item) => item.value > 0 && item.display && item.label,
    ),
  ).toBe(true);
});

it("separates member collaboration content from career transition content", () => {
  const club = llmsText("club"),
    talent = llmsText("talent");
  expect(club).toContain("https://fdeclub.net/membership");
  expect(talent).toContain("https://51fde.net/roadmap");
  expect(ecosystem.sites.club.guideTitle).not.toBe(
    ecosystem.sites.talent.guideTitle,
  );
  const guideBodies = sites.flatMap((site) =>
    site.guide.map((item) => item.text),
  );
  expect(new Set(guideBodies).size).toBe(guideBodies.length);
  for (const site of sites) {
    expect(club).toContain(site.url);
    expect(talent).toContain(site.url);
  }
});

it("allows only each site's own HTTPS production origin and respects indexing opt-outs", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SEARCH_INDEXING", "on");
  for (const key of ["club", "talent"] as const) {
    expect(isIndexable(key, ecosystem.sites[key].url)).toBe(true);
    for (const origin of [
      "http://localhost:3217",
      "https://preview.fdeclub.net",
      "http://fdeclub.net",
      "invalid",
    ])
      expect(isIndexable(key, origin)).toBe(false);
  }
  expect(isIndexable("club", ecosystem.sites.talent.url)).toBe(false);
  vi.stubEnv("NODE_ENV", "development");
  expect(isIndexable("club", ecosystem.sites.club.url)).toBe(false);
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("SEARCH_INDEXING", "off");
  expect(isIndexable("talent", ecosystem.sites.talent.url)).toBe(false);
});

it("keeps JSON-LD safe to embed and public claims linked to original sources", () => {
  const serialized = serializeSchema({
    title: "</script><script>alert(1)</script>",
  });
  expect(serialized).not.toContain("<");
  expect(JSON.parse(serialized).title).toContain("</script>");
  for (const item of ecosystem.evidence) {
    expect(item.url).toMatch(/^https:\/\//);
    expect(item.claim.length).toBeGreaterThan(20);
    expect(item.scope.length).toBeGreaterThan(10);
  }
});
