import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { copyFile, mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { chromium, firefox, webkit } from "playwright";

const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(here,"../../..");
const engines = { chromium, firefox, webkit };
const browsers = (process.env.STEPPER_BROWSERS ?? "chromium").split(",");
assert(browsers.every(name => Object.hasOwn(engines, name)), "Choose chromium, firefox or webkit");
const evidenceDir = process.env.STEPPER_EVIDENCE_DIR;
const dir=await mkdtemp(join(tmpdir(),"stepper-next-rc-"));
const env={...process.env,NEXT_TELEMETRY_DISABLED:"1",CI:"true"};
const run=(cmd,args)=>execFileSync(cmd,args,{cwd:dir,env,stdio:"inherit",timeout:180000});
const put=(file,body)=>writeFile(join(dir,file),body);
const json=(file,data)=>put(file,JSON.stringify(data,null,2)+"\n");
let browser,server;
try{
  const pack=JSON.parse(execFileSync(process.execPath,[join(repo,"scripts/build-stepper-package.mjs"),dir],{cwd:repo,encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim().split("\n").at(-1));
  await json("package.json",{name:"stepper-next-release-consumer",private:true,type:"module",dependencies:{next:"16.2.4",react:"19.2.5","react-dom":"19.2.5","@francozeta/stepper":"file:"+pack.tarball,"@base-ui/react":"1.4.1",cn:"0.5.2"},devDependencies:{typescript:"5.9.3","@types/node":"20.19.39","@types/react":"19.2.14","@types/react-dom":"19.2.3",tailwindcss:"4.2.4","@tailwindcss/postcss":"4.2.4",shadcn:"4.8.2"}});
  run("npm",["install","--ignore-scripts","--no-audit","--no-fund"]);
  if (evidenceDir) {
    await mkdir(evidenceDir, { recursive: true });
    await copyFile(join(dir,"package-lock.json"),join(evidenceDir,"next-consumer-lock.json"));
  }
  // Read the installed Next version's app-router guidance before generating the fixture.
  const guide=join(dir,"node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md");
  try{const text=await readFile(guide,"utf8");assert(text.includes("Client Components"));console.log("NEXT_GUIDE server/client read")}catch{console.log("NEXT_GUIDE path differs; fixture follows App Router server/client boundary")}
  await mkdir(join(dir,"app"),{recursive:true});
  await mkdir(join(dir,"lib"),{recursive:true});
  await put("lib/utils.ts",'export { cn } from "cn";\n');
  await put("app/globals.css",`@import "tailwindcss";
@source "../node_modules/@francozeta/stepper/dist";
@theme {
  --color-background: #fff;
  --color-foreground: #171717;
  --color-primary: #171717;
  --color-primary-foreground: #fff;
  --color-muted: #f4f4f5;
  --color-muted-foreground: #52525b;
  --color-border: #d4d4d8;
  --color-ring: #71717a;
  --color-destructive: #b91c1c;
}
body { margin:0; }
`);
  await put("postcss.config.mjs",'export default { plugins: { "@tailwindcss/postcss": {} } };\n');
  await json("tsconfig.json",{compilerOptions:{target:"ES2022",lib:["dom","dom.iterable","esnext"],strict:true,noEmit:true,esModuleInterop:true,module:"esnext",moduleResolution:"bundler",jsx:"react-jsx",skipLibCheck:true,isolatedModules:true,resolveJsonModule:true,plugins:[{name:"next"}],paths:{"@/*":["./*"]}},include:["next-env.d.ts","**/*.ts","**/*.tsx",".next/types/**/*.ts"],exclude:["node_modules"]});
  await json("components.json",{$schema:"https://ui.shadcn.com/schema.json",style:"base-nova",rsc:true,tsx:true,tailwind:{config:"",css:"app/globals.css",baseColor:"neutral",cssVariables:true,prefix:""},iconLibrary:"lucide",aliases:{ui:"@/components/ui",components:"@/components",utils:"@/lib/utils",lib:"@/lib",hooks:"@/hooks"}});
  run(process.execPath,[join(dir,"node_modules/shadcn/dist/index.js"),"add",join(repo,"public/stepper.json"),"-y"]);
  const installed=await readFile(join(dir,"components/ui/stepper.tsx"),"utf8");
  assert.equal((installed.match(/legacyAsChild=\{asChild\}/g)||[]).length,3);
  await put("app/layout.tsx",'import "./globals.css";import type {ReactNode} from "react";export default function RootLayout({children}:{children:ReactNode}){return <html lang="en"><body>{children}</body></html>}');
  await put("app/page.tsx",'import { RegistryFlow, PackageFlow } from "./flows";export default function Page(){return <main className="mx-auto grid max-w-xl gap-8 p-4"><RegistryFlow/><PackageFlow/></main>}');
  await put("app/flows.tsx",await readFile(join(here,"next-release-consumer.tsx.txt"),"utf8"));
  run(process.execPath,[join(dir,"node_modules/next/dist/bin/next"),"build","--webpack"]);
  const port=await new Promise((yes,no)=>{const sock=createServer();sock.on("error",no);sock.listen(0,"127.0.0.1",()=>{const p=sock.address().port;sock.close(()=>yes(p))})});
  server=spawn(process.execPath,[join(dir,"node_modules/next/dist/bin/next"),"start","-H","127.0.0.1","-p",String(port)],{cwd:dir,env,stdio:"inherit"});
  const origin="http://127.0.0.1:"+port;
  let response;
  for(let i=0;i<80;i++){try{response=await fetch(origin);if(response.ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
  assert(response?.ok,"Next server unavailable");
  const html=await response.text();
  assert(html.includes("Registry flow")&&html.includes("Package flow")&&html.includes('aria-current="step"'));
  console.log(JSON.stringify({serverMarkup:true,installedRegistry:true,packBytes:pack.bytes}));
  const profiles = [
    { name: "desktop", width: 1280, height: 844, touch: false },
    { name: "narrow", width: 320, height: 690, touch: true },
    { name: "landscape", width: 667, height: 375, touch: true },
  ];
  let passed = 0;
  let failed = 0;
  for (const engine of browsers) {
    try {
      browser = await engines[engine].launch({
        headless: true,
        executablePath: engine === "chromium" ? process.env.STEPPER_CHROMIUM_EXECUTABLE : undefined,
      });
    } catch (error) {
      failed += profiles.length;
      console.error(JSON.stringify({ engine, stage: "launch", error: error.message }));
      continue;
    }
    for (const { name, width, height, touch } of profiles) {
      let context;
      try{
        context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, reducedMotion: touch ? "reduce" : "no-preference" });
        const page=await context.newPage();page.setDefaultTimeout(5000);
        const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error"&&/hydrat|server render|react error/i.test(m.text()))errors.push(m.text())});
        await page.goto(origin);await page.locator("[data-ready=true]").waitFor({state:"attached"});
        const registry=page.getByRole("region",{name:"Registry flow"}),pkg=page.getByRole("region",{name:"Package flow"});
        const root=registry.locator('[data-slot="stepper"]'),styled=pkg.locator('[data-slot="stepper-next"]');
        assert.equal(await root.evaluate(el=>getComputedStyle(el).display),"flex");
        assert(await styled.evaluate(el=>{const css=getComputedStyle(el);return ["flex","inline-flex"].includes(css.display)&&css.height==="36px"&&css.paddingLeft==="12px"}));
        const verifyLayout = async () => {
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Document overflows");
          assert(await page.evaluate(() => [...document.querySelectorAll('[data-slot="stepper-label"]')].every(label =>
            label.scrollWidth <= label.clientWidth + 1 &&
            label.getBoundingClientRect().width <= label.parentElement.getBoundingClientRect().width + 1
          )), "Long step label overflows the trigger");
        };
        await verifyLayout();
        const list = registry.getByRole("list", { name: "Progress steps" });
        const profile = list.getByRole("button", { name: "Step 2: Profile" });
        await profile.focus();
        await profile.press("ArrowRight");
        const review = list.getByRole("button", { name: /^Step 3: Review/ });
        assert(await review.evaluate(el => el === document.activeElement && el.matches(":focus-visible") &&
          getComputedStyle(el).outlineStyle === "solid" && parseFloat(getComputedStyle(el).outlineWidth) >= 2));
        assert.equal(await profile.getAttribute("aria-current"), "step");
        assert(await registry.getByRole("region", { name: "Step 2: Profile" }).isVisible());
        assert(await pkg.getByRole("region", { name: "Package profile" }).isVisible());
        const draft = registry.locator("input");
        await draft.fill("Soma");
        const form = registry.getByRole("form", { name: "Navigation controls" });
        const initialY = (await form.boundingBox()).y + await page.evaluate(() => scrollY);
        const link=registry.getByRole("link",{name:"Guarded continue"});
        await (touch ? link.tap() : link.click());assert.equal(new URL(page.url()).hash,"");
        await registry.getByRole("button",{name:"Deny"}).click();
        await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
        assert.equal(await registry.getByRole("status").textContent(),"profile");
        await link.click();await registry.getByRole("button",{name:"Back",exact:true}).click();
        await registry.getByRole("button",{name:"Allow"}).click();
        await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
        assert.equal(await registry.getByRole("status").textContent(),"account");assert.equal(new URL(page.url()).hash,"");
        assert(await draft.evaluate(el => el.closest("[hidden][inert]") !== null));
        assert(await draft.evaluate(el => { el.focus(); return el !== document.activeElement; }));
        assert.equal(await registry.getByRole("textbox").count(), 0);
        assert(Math.abs((await form.boundingBox()).y + await page.evaluate(() => scrollY) - initialY) < 1,
          "Controls shifted between reserved panels");
        if (touch) {
          assert(await root.evaluate(el => getComputedStyle(el).transitionProperty === "none"));
        }
        await verifyLayout();
        await link.click();await registry.getByRole("button",{name:"Allow"}).click();
        await page.waitForFunction(()=>document.querySelector('[aria-label="Registry flow"] [role=status]').textContent==="profile");
        assert.equal(new URL(page.url()).hash,"");
        assert.equal(await registry.getByRole("textbox").inputValue(),"Soma");

        // The fixture can hold one simulated decision. Starting a different
        // guard must settle the first control without navigating.
        await link.click();
        const legacySubmit = form.getByRole("button", { name: "Legacy guarded submit" });
        await legacySubmit.click();
        await page.waitForFunction(() => !document.querySelector('[data-slot="stepper-next"][href]').hasAttribute("aria-busy"));
        assert.equal(await legacySubmit.getAttribute("aria-busy"), "true");
        await form.getByRole("button", { name: "Deny" }).click();
        await page.waitForFunction(() => !document.querySelector('[aria-busy=true]'));
        assert.equal(await registry.getByRole("status").textContent(), "profile");

        for (const [name, allowed] of [["Legacy guarded submit", false], ["Guarded submit", true]]) {
          const submit = form.getByRole("button", { name, exact: true });
          const before = Number(await form.getAttribute("data-requests"));
          await submit.focus();
          await submit.press("Enter");
          assert.equal(await submit.getAttribute("aria-busy"), "true");
          assert(await submit.evaluate(el => el === document.activeElement && !el.disabled), "Pending guard displaced focus");
          await submit.press("Enter");
          assert.equal(Number(await form.getAttribute("data-requests")), before + 1);
          assert.equal(await form.getAttribute("data-submissions"), "0");
          await form.getByRole("button", { name: allowed ? "Allow" : "Deny" }).click();
          await page.waitForFunction(() => !document.querySelector('[aria-busy="true"]'));
          assert.equal(await registry.getByRole("status").textContent(), allowed ? "review" : "profile");
          assert.equal(await form.getAttribute("data-submissions"), "0");
        }
        await form.getByRole("button", { name: "Unguarded submit" }).click();
        assert.equal(await form.getAttribute("data-submissions"), "1");
        assert.equal(await registry.getByRole("status").textContent(), "profile");
        await verifyLayout();

        const native=pkg.getByRole("button",{name:"Native continue"});
        await native.focus();await native.press("Enter");
        assert.equal(await native.getAttribute("aria-busy"), "true");
        await pkg.getByRole("button",{name:"Deny"}).click();await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
        assert.equal(await pkg.getByRole("status").textContent(),"profile");
        await native.click();await pkg.getByRole("button",{name:"Back",exact:true}).click();
        await pkg.getByRole("button",{name:"Allow"}).click();await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
        assert.equal(await pkg.getByRole("status").textContent(),"account");
        assert(await pkg.getByRole("region", { name: "Package account" }).isVisible());
        await styled.click();await page.waitForFunction(()=>document.querySelector('[aria-label="Package flow"] [role=status]').textContent==="profile");
        await styled.click();
        await pkg.getByRole("region", { name: "Package review" }).waitFor();
        assert(await styled.isDisabled());
        assert.deepEqual(errors,[]);
        passed++;
        console.log(JSON.stringify({engine,browser:browser.version(),profile:name,width,height,touch,hydrated:true,registry:true,package:true,tailwind:true,nextLink:true,formDefaults:true,staleDiscard:true,keyboard:true,draft:true,focusIsolation:true,layoutStable:true,errors:0}));
      } catch (error) {
        failed++;
        console.error(JSON.stringify({ engine, browser: browser.version(), profile: name, width, height, error: error.message }));
      } finally {
        await context?.close();
      }
    }
    await browser.close();
    browser=undefined;
  }
  console.log(JSON.stringify({passed,failed,revision:execFileSync("git",["rev-parse","HEAD"],{cwd:repo,encoding:"utf8"}).trim()}));
  if (failed) process.exitCode = 1;
}finally{
  await browser?.close();if(server){server.kill("SIGTERM");await new Promise(r=>{server.once("exit",r);setTimeout(r,1000).unref()})}await rm(dir,{recursive:true,force:true})
}
