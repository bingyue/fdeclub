/** Canonical source: FDEClub/ecosystem. No runtime cross-repository dependencies. */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const check = args.includes("--check");
const targetIndex = args.indexOf("--talent-root");
if (targetIndex === -1 || !args[targetIndex + 1])
  throw new Error(
    "Pass --talent-root /path/to/51fde (and optionally --check).",
  );
const talentRoot = path.resolve(args[targetIndex + 1]);
const clubPackage = JSON.parse(
  await readFile(path.join(root, "package.json"), "utf8"),
);
const talentPackage = JSON.parse(
  await readFile(path.join(talentRoot, "package.json"), "utf8"),
);
if (clubPackage.name !== "fdeclub" || talentPackage.name !== "51fde")
  throw new Error("Refusing to write outside the two approved repositories.");
const raw = await readFile(path.join(root, "ecosystem/brand.json"), "utf8");
const data = JSON.parse(raw);
if (
  data.schemaVersion !== 1 ||
  Object.keys(data.sites).length !== 4 ||
  !/^\d{4}-\d{2}-\d{2}$/.test(data.impact.asOf)
)
  throw new Error("Invalid ecosystem manifest.");
for (const site of Object.values(data.sites)) {
  if (
    new URL(site.url).protocol !== "https:" ||
    !site.role ||
    !site.description ||
    !site.guide.length
  )
    throw new Error("Invalid site content.");
}
const source = await readFile(path.join(root, "ecosystem/index.ts"), "utf8");
let stale = false;
for (const directory of [root, talentRoot]) {
  for (const [relative, content] of [
    ["src/lib/ecosystem/brand.json", raw],
    ["src/lib/ecosystem/index.ts", source],
  ]) {
    const target = path.join(directory, relative);
    const existing = await readFile(target, "utf8").catch(() => "");
    if (existing === content) continue;
    if (check) {
      stale = true;
      console.error(`Out of sync: ${target}`);
    } else {
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, content);
    }
  }
}
if (stale) process.exitCode = 1;
else
  console.log(
    check
      ? "Both ecosystem snapshots match the canonical source."
      : "Synchronized FDEClub and 51FDE only.",
  );
