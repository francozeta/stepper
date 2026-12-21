import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdir, mkdtemp, readFile, writeFile, copyFile, rm } from "node:fs/promises";
import { createServer } from "node:net";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { chromium } from "playwright";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../../..");
const work = await mkdtemp(join(tmpdir(), "stepper-next-consumer-"));
const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
let browser, server;
try {
  const releaseVersion = process.env.STEPPER_NPM_RELEASE_VERSION;
  const pack = JSON.parse(execFileSync(process.execPath, [join(repo, "scripts/build-stepper-package.mjs"), work, ...(releaseVersion ? ["--release-version=" + releaseVersion] : [])], { cwd: repo, encoding: "utf8" }).trim().split("\n").at(-1));
  await mkdir(join(work, "app"));
  await writeFile(join(work, "package.json"), JSON.stringify({
    name: "stepper-independent-next", private: true,
    dependencies: { "@francozeta/stepper": "file:" + pack.tarball, next: "16.5.0", react: "19.2.5", "react-dom": "19.2.5" },
    devDependencies: { typescript: "5.9.3", "@types/react": "19.2.14", "@types/react-dom": "19.2.3", "@types/node": "22.19.15" }
  }));
  await copyFile(join(here, "package-next-consumer.tsx.txt"), join(work, "app/page.tsx"));
  await writeFile(join(work, "app/layout.tsx"), 'export default function Layout({children}: {children: React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }');
  await writeFile(join(work, "next.config.mjs"), "export default { experimental: { cpus: 1 } };");
  await writeFile(join(work, "tsconfig.json"), JSON.stringify({
    compilerOptions: { strict: true, target: "ES2022", lib: ["DOM", "DOM.Iterable", "ESNext"], module: "ESNext", moduleResolution: "Bundler", jsx: "react-jsx", skipLibCheck: true, noEmit: true, isolatedModules: true, esModuleInterop: true, plugins: [{ name: "next" }] },
    include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"], exclude: ["node_modules"]
  }));
  execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], { cwd: work, env, stdio: "inherit", timeout: 120000 });
  if (process.env.STEPPER_EVIDENCE_DIR) {
    await mkdir(process.env.STEPPER_EVIDENCE_DIR, { recursive: true });
    await copyFile(join(work, "package-lock.json"), join(process.env.STEPPER_EVIDENCE_DIR, "package-next-consumer-lock.json"));
  }
  const cli = join(work, "node_modules/next/dist/bin/next");
  execFileSync(process.execPath, [cli, "build", "--webpack"], { cwd: work, env, stdio: "inherit", timeout: 120000 });
  const probe = createServer();
  await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  server = spawn(process.execPath, [cli, "start", "--hostname", "127.0.0.1", "--port", String(port)], { cwd: work, env, stdio: "inherit" });
  const url = "http://127.0.0.1:" + port;
  let ready = false;
  for (let i = 0; i < 80; i++) {
    try { ready = (await fetch(url)).ok; if (ready) break; } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert(ready, "Next consumer failed to start");
  browser = await chromium.launch({ headless: true, executablePath: process.env.STEPPER_CHROMIUM_EXECUTABLE });
  const ssr = await browser.newPage({ javaScriptEnabled: false });
  await ssr.goto(url);
  assert.equal(await ssr.getByRole("status").textContent(), "profile");
  assert(await ssr.getByRole("textbox", { name: "Draft" }).isVisible());
  await ssr.close();

  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "networkidle" });
  assert.equal(await page.getByTestId("alias").textContent(), "true");
  const status = page.getByRole("status");
  const draft = page.getByRole("textbox", { name: "Draft" });
  const button = name => page.getByRole("button", { name, exact: true });
  await draft.fill("retained across navigation");
  await button("Check").click();
  await page.locator("button[aria-busy=true]").waitFor();
  await button("Back").click();
  await button("Resolve check").click();
  await page.locator("button[aria-busy=true]").waitFor({ state: "hidden" });
  assert.equal(await status.textContent(), "account");
  assert.equal(await draft.count(), 0);
  await button("Styled next").click();
  assert.equal(await status.textContent(), "profile");
  assert.equal(await draft.inputValue(), "retained across navigation");
  await button("Check").click();
  await button("Reject check").click();
  await page.getByRole("alert").filter({ hasText: "Guard rejected" }).waitFor();
  assert.equal(await status.textContent(), "profile");
  await button("Check").focus();
  await page.keyboard.press("Enter");
  await button("Resolve check").click();
  await page.waitForFunction(() => document.querySelector('[role=status]').textContent === "review");
  assert(await button("Check").isDisabled());
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({ next: "16.5.0", ssr: true, hydration: true, sharedContext: true, retainedDraft: true, staleDiscard: true, rejectionRecovery: true, keyboard: true, errors: 0, packedBytes: pack.bytes }));
} finally {
  await browser?.close();
  if (server && server.exitCode === null) {
    server.kill("SIGTERM");
    await new Promise(resolve => server.once("exit", resolve));
  }
  await rm(work, { recursive: true, force: true });
}
