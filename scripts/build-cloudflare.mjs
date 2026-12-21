import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const preview = process.argv.includes("--preview");
execFileSync("pnpm", ["exec", "next", "build"], {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_STEPPER_STATIC_EXPORT: "1", NEXT_PUBLIC_STEPPER_PREVIEW: preview ? "1" : "0" },
});

const output = "out";
const registryFiles = (await readdir("public")).filter((name) => name.endsWith(".json"));
await mkdir(path.join(output, "r"), { recursive: true });
for (const name of registryFiles) {
  await cp(path.join(output, name), path.join(output, "r", name));
}

// Preserve the historical path redirects without invoking a Worker.
const redirects = [
  ["/getting-started", "/docs/installation"],
  ["/docs/getting-started", "/docs/installation"],
  ["/api", "/docs/api"],
  ["/examples", "/docs/blocks"],
  ["/docs/examples", "/docs/blocks"],
  ["/forms", "/docs/forms"],
  ["/patterns", "/docs/patterns"],
  ["/styling", "/docs/styling"],
  ["/changelog", "/docs/changelog"],
];
async function addMarkdownRedirects(directory, prefix = "/markdown") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const url = prefix + "/" + entry.name;
    if (entry.isDirectory()) await addMarkdownRedirects(path.join(directory, entry.name), url);
    else if (entry.name.endsWith(".md")) redirects.push([url.slice(0, -3), url]);
  }
}
await addMarkdownRedirects(path.join(output, "markdown"));
await writeFile(path.join(output, "_redirects"), redirects.map(([from, to]) => `${from} ${to} 301`).join("\n") + "\n/temporary-overview /docs 302\n");
const headers = [
  "/*\n  X-Content-Type-Options: nosniff",
  "/markdown/*\n  Content-Type: text/markdown; charset=utf-8",
  "/api/search\n  Content-Type: application/json; charset=utf-8",
  "/drafts/*\n  X-Robots-Tag: noindex, nofollow",
];
if (preview) headers[0] += "\n  X-Robots-Tag: noindex, nofollow";
await writeFile(path.join(output, "_headers"), headers.join("\n\n") + "\n");
if (preview) await writeFile(path.join(output, "robots.txt"), "User-agent: *\nAllow: /\n");

// Fail a preview before upload if the canonical output or registry mirror is missing.
const home = await readFile(path.join(output, "index.html"), "utf8");
if (!home.includes("https://stepper.francozeta.com")) throw new Error("Wrong canonical host");
if (preview) assert(home.includes("https://stepper-preview.francozeta.workers.dev"), "Preview installer must target preview");
const registry = await readFile(path.join(output, "stepper.json"), "utf8");
if (registry !== await readFile(path.join(output, "r", "stepper.json"), "utf8")) throw new Error("Registry alias mismatch");
const search = JSON.parse(await readFile(path.join(output, "api/search"), "utf8"));
assert.equal(search.type, "advanced", "Missing static docs index");
for (const name of registryFiles) {
  assert.equal(await readFile(path.join(output, name), "utf8"), await readFile(path.join(output, "r", name), "utf8"));
}
for (const file of ["docs/installation.html", "docs/api.html", "blocks/subscription-checkout.html", "markdown/installation.md", "markdown/adapters/react-hook-form.md", "llms.txt", "llms-full.txt", "rss.xml", "sitemap.xml", "404.html"]) {
  assert((await readFile(path.join(output, file))).length > 0, "Missing export: " + file);
}
const sitemap = await readFile(path.join(output, "sitemap.xml"), "utf8");
assert(sitemap.includes("https://stepper.francozeta.com/docs/installation"));
assert(!sitemap.includes("/drafts/"));
assert(!home.includes("/_vercel/insights"));
console.log("Cloudflare static artifact ready:", preview ? "noindex preview" : "production");
