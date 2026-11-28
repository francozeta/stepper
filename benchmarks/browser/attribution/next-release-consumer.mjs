import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { chromium } from "playwright";

const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(here,"../../..");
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
  // Read the installed Next version's app-router guidance before generating the fixture.
  const guide=join(dir,"node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.mdx");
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
  browser=await chromium.launch({headless:true,executablePath:process.env.STEPPER_CHROMIUM_EXECUTABLE});
  for(const width of [390,1280]){
    const context=await browser.newContext({viewport:{width,height:844},reducedMotion:width===390?"reduce":"no-preference",hasTouch:width===390});
    try{
      const page=await context.newPage();page.setDefaultTimeout(5000);
      const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error"&&/hydrat|server render|react error/i.test(m.text()))errors.push(m.text())});
      await page.goto(origin);await page.locator("[data-ready=true]").waitFor({state:"attached"});
      const registry=page.getByRole("region",{name:"Registry flow"}),pkg=page.getByRole("region",{name:"Package flow"});
      const root=registry.locator('[data-slot="stepper"]'),styled=pkg.locator('[data-slot="stepper-next"]');
      assert.equal(await root.evaluate(el=>getComputedStyle(el).display),"flex");
      assert(await styled.evaluate(el=>{const css=getComputedStyle(el);return ["flex","inline-flex"].includes(css.display)&&css.height==="36px"&&css.paddingLeft==="12px"}));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      const link=registry.getByRole("link",{name:"Guarded continue"});
      await link.click();assert.equal(new URL(page.url()).hash,"");
      await registry.getByRole("button",{name:"Deny"}).click();
      await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
      assert.equal(await registry.getByRole("status").textContent(),"profile");
      await link.click();await registry.getByRole("button",{name:"Back",exact:true}).click();
      await registry.getByRole("button",{name:"Allow"}).click();
      await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
      assert.equal(await registry.getByRole("status").textContent(),"account");assert.equal(new URL(page.url()).hash,"");
      await link.click();await registry.getByRole("button",{name:"Allow"}).click();
      await page.waitForFunction(()=>document.querySelector('[aria-label="Registry flow"] [role=status]').textContent==="profile");
      assert.equal(new URL(page.url()).hash,"");
      await registry.getByRole("textbox").fill("Soma");
      await registry.getByRole("button",{name:"Back",exact:true}).click();
      assert.equal(await registry.getByRole("textbox").inputValue(),"Soma");
      const native=pkg.getByRole("button",{name:"Native continue"});
      await native.focus();await native.press("Enter");
      await pkg.getByRole("button",{name:"Deny"}).click();await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
      assert.equal(await pkg.getByRole("status").textContent(),"profile");
      await native.click();await pkg.getByRole("button",{name:"Back",exact:true}).click();
      await pkg.getByRole("button",{name:"Allow"}).click();await page.waitForFunction(()=>!document.querySelector('[aria-busy=true]'));
      assert.equal(await pkg.getByRole("status").textContent(),"account");
      await styled.click();await page.waitForFunction(()=>document.querySelector('[aria-label="Package flow"] [role=status]').textContent==="profile");
      assert.deepEqual(errors,[]);
      console.log(JSON.stringify({width,hydrated:true,registry:true,package:true,tailwind:true,nextLink:true,staleDiscard:true,keyboard:true,draft:true,errors:0}));
    }finally{await context.close()}
  }
  console.log(JSON.stringify({browser:browser.version(),passed:2,revision:execFileSync("git",["rev-parse","HEAD"],{cwd:repo,encoding:"utf8"}).trim()}));
}finally{
  await browser?.close();if(server){server.kill("SIGTERM");await new Promise(r=>{server.once("exit",r);setTimeout(r,1000).unref()})}await rm(dir,{recursive:true,force:true})
}
