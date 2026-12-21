import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { gzipSync } from "node:zlib";
import { createServer } from "node:http";
import { build } from "esbuild";
import { chromium } from "playwright";
const here=dirname(fileURLToPath(import.meta.url)),repo=resolve(here,"../../..");
const evidenceDir = process.env.STEPPER_EVIDENCE_DIR;
const work=await mkdtemp(join(tmpdir(),"stepper-consumer-"));
let browser,server;
try{
  const releaseVersion=process.env.STEPPER_NPM_RELEASE_VERSION;
  const pack=JSON.parse(execFileSync(process.execPath,[join(repo,"scripts/build-stepper-package.mjs"),work,...(releaseVersion?["--release-version="+releaseVersion]:[])],{cwd:repo,encoding:"utf8",stdio:["ignore","pipe","inherit"]}).trim().split("\n").at(-1));
  console.log(JSON.stringify({pack:{bytes:pack.bytes,unpackedBytes:pack.unpackedBytes,files:pack.files}}));
  await writeFile(join(work,"package.json"),JSON.stringify({name:"independent-stepper-probe",private:true,type:"module",dependencies:{"@francozeta/stepper":"file:"+pack.tarball,react:"19.2.5","react-dom":"19.2.5","@base-ui/react":"1.4.1",cn:"0.5.2"},devDependencies:{typescript:"5.9.3","@types/react":"19.2.14","@types/react-dom":"19.2.3"}}));
  execFileSync("npm",["install","--ignore-scripts","--no-audit","--no-fund"],{cwd:work,stdio:"inherit"});
  if (evidenceDir) {
    await mkdir(evidenceDir, { recursive: true });
    await copyFile(join(work,"package-lock.json"),join(evidenceDir,"package-consumer-lock.json"));
  }
  await writeFile(join(work,"entry.tsx"),await readFile(join(here,"package-consumer.tsx.txt")));
  await writeFile(join(work,"tsconfig.json"),JSON.stringify({compilerOptions:{target:"ES2022",lib:["ES2022","DOM"],module:"ESNext",moduleResolution:"Bundler",jsx:"react-jsx",strict:true,skipLibCheck:true,noEmit:true},include:["entry.tsx"]}));
  execFileSync(process.execPath,[join(work,"node_modules/typescript/bin/tsc"),"-p",join(work,"tsconfig.json")],{cwd:work,stdio:"inherit"});
  const meta=await readFile(join(work,"node_modules/@francozeta/stepper/dist/core.js"),"utf8");
  assert(!meta.includes('from "@base-ui/')&&!meta.includes('from "cn"'));
  const runtime=await execFileSync(process.execPath,["--input-type=module","-e",`import * as root from "@francozeta/stepper";import * as styled from "@francozeta/stepper/styled";import * as headless from "@francozeta/stepper/headless";import React from "react";import {renderToString} from "react-dom/server";const names=["Stepper","StepperContent","StepperDescription","StepperIndicator","StepperItem","StepperLabel","StepperList","StepperNext","StepperPrevious","StepperSeparator","StepperTrigger"];for(const name of names){if(root[name]!==styled[name]||root[name].displayName!==name)throw Error(name)}if(root.StepperProvider!==headless.StepperProvider||root.useStepperNavigation!==headless.useStepperNavigation||headless.StepperProvider.displayName!=="StepperProvider")throw Error("context export identity");const html=renderToString(React.createElement(headless.StepperProvider,{steps:[{value:"a"},{value:"b"}]},React.createElement(styled.StepperNext,null,"Next")));if(!html.includes("Next"))throw Error("SSR");console.log(JSON.stringify({names:names.length+1,identity:true,ssr:true}))`],{cwd:work,encoding:"utf8"});
  console.log(runtime.trim());
  const opts={absWorkingDir:work,bundle:true,platform:"browser",jsx:"automatic",minify:true,write:false,metafile:true,define:{"process.env.NODE_ENV":'"production"'}};
  const assets={};
  for(const mode of ["mixed","headless","native"]){
    const file=join(work,mode+".tsx");
    if(mode==="mixed")await writeFile(file,await readFile(join(work,"entry.tsx")));
    else{
      const header='import * as React from "react";import {createRoot} from "react-dom/client";';
      const native='function App(){const [v,set]=React.useState("account");return <><p>{v}</p><button onClick={()=>set("review")}>Continue</button></>}';
      const headless='import {StepperProvider,useStepper,useStepperNavigation} from "@francozeta/stepper/headless";function Controls(){const {value}=useStepper();const next=useStepperNavigation({direction:"next",onBeforeNavigate:async()=>true});return <><p>{value}</p><button disabled={next.disabled} aria-busy={next.pending||undefined} onClick={next.onClick}>Continue</button></>}function App(){return <StepperProvider steps={[{value:"account"},{value:"review"}]}><Controls/></StepperProvider>}';
      await writeFile(file,header+(mode==="native"?native:headless)+'createRoot(document.getElementById("root")).render(<App/>);');
    }
    const output=await build({...opts,entryPoints:[file]});
    const bytes=output.outputFiles[0].contents;assets[mode]=bytes;
    const inputs=Object.values(output.metafile.outputs)[0].inputs;
    const deps={baseUi:0,cn:0};for(const [name,info] of Object.entries(inputs)){
      if(name.includes("node_modules/@base-ui/"))deps.baseUi+=info.bytesInOutput;
      if(name.includes("node_modules/cn/"))deps.cn+=info.bytesInOutput;
    }
    if(mode==="headless")assert.deepEqual(deps,{baseUi:0,cn:0});
    if(mode==="mixed")assert(deps.baseUi>0&&deps.cn>0);
    console.log(JSON.stringify({mode,bytes:bytes.length,gzip:gzipSync(bytes).length,...deps}));
  }
  server=createServer((req,res)=>{if(req.url==="/mixed.js"){res.setHeader("content-type","text/javascript");res.end(assets.mixed)}else{res.setHeader("content-type","text/html");res.end('<!doctype html><html lang="en"><div id="root"></div><script src="/mixed.js"></script></html>')}});
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.STEPPER_CHROMIUM_EXECUTABLE});
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});page.setDefaultTimeout(5000);
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  await page.goto("http://127.0.0.1:"+server.address().port);
  const next=page.getByRole("button",{name:"Continue",exact:true}),back=page.getByRole("button",{name:"Back",exact:true}),status=page.getByRole("status");
  await next.click();await page.evaluate(()=>window.probe.reject());await page.waitForFunction(()=>!document.querySelector('button[aria-busy=true]'));assert.equal(await status.textContent(),"profile");
  await next.click();await back.click();await page.evaluate(()=>window.probe.resolve(true));await page.waitForFunction(()=>!document.querySelector('button[aria-busy=true]'));assert.equal(await status.textContent(),"account");
  await page.getByRole("button",{name:"Styled continue"}).click();await page.waitForFunction(()=>document.querySelector('[role=status]').textContent==="profile");
  await next.focus();await next.press("Enter");await page.evaluate(()=>window.probe.resolve(true));await page.waitForFunction(()=>document.querySelector('[role=status]').textContent==="review");
  assert(await next.isDisabled());assert.deepEqual(errors,[]);assert(await page.evaluate(()=>window.probe.same));assert((await page.evaluate(()=>window.probe.events)).includes("error"));
  console.log(JSON.stringify({browser:browser.version(),mixed:true,types:true,ssr:true,guardRecovery:true,staleDiscard:true,keyboard:true,errors:0}));
}finally{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));await rm(work,{recursive:true,force:true})}
