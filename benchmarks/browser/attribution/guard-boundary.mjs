import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { createServer } from "node:http";
import { chromium } from "playwright";
const here=dirname(fileURLToPath(import.meta.url)), repo=join(here,"../../..");
let browser,server;
const core=await readFile(join(repo,"components/ui/stepper.tsx"),"utf8");
const installed=JSON.parse(await readFile(join(repo,"public/stepper.json"),"utf8")).files.find(f=>f.path==="registry/default/ui/stepper.tsx").content;
assert.equal(core,installed);
const gate=core.replace(/^setDisplayName\((\w+), ("[^"]+")\);$/gm,'if (process.env.NODE_ENV !== "production") { setDisplayName($1, $2); }');
assert.notEqual(core,gate);
// Pure aliases preserve the exported public displayName when used, without
// retaining every unrelated component. Internal functions keep their names
// in source; evaluate minified metadata separately.
const pairs=[...core.matchAll(/^setDisplayName\((\w+), ("[^"]+")\);$/gm)];
assert(pairs.length>0);
let pure=core.replace(/^setDisplayName\((\w+), ("[^"]+")\);$/gm,'const Named$1 = /* @__PURE__ */ named($1, $2);');
pure=pure.replace('function setDisplayName(component: object, displayName: string) {\n  (component as { displayName?: string }).displayName = displayName;\n}', 'function named<T extends object>(component: T, displayName: string): T {\n  (component as { displayName?: string }).displayName = displayName;\n  return component;\n}');
for(const [,name] of pairs){
  pure=pure.replace(new RegExp("^  "+name+",\\n","m"),"  Named"+name+" as "+name+",\n");
}
assert(!pure.includes("setDisplayName("));
const fixture=(mode,source)=>`import * as React from "react";import {createRoot} from "react-dom/client";
import {StepperProvider,useStepper,${mode==="hook"?"useStepperNavigation":"StepperNext,StepperPrevious"}} from "./${source}";
const steps=[{value:"account"},{value:"profile"},{value:"review"}];const events=[];
let resolve,reject,swap;
const guard=()=>{events.push("guard");return new Promise((yes,no)=>{resolve=yes;reject=no})};
const onError=()=>events.push("guard-error");
function Controls(){
  const api=useStepper();
  ${mode==="hook"?'const next=useStepperNavigation({direction:"next",onBeforeNavigate:guard,onGuardError:onError});const back=useStepperNavigation({direction:"previous"});':""}
  return <section aria-label="Workspace"><p role="status">{api.value}</p>
    ${mode==="hook"?'<button type="button" disabled={back.disabled} aria-busy={back.pending||undefined} onClick={back.onClick}>Back</button><button type="button" disabled={next.disabled} aria-busy={next.pending||undefined} onClick={next.onClick}>Continue</button>':'<StepperPrevious render={<button/>}>Back</StepperPrevious><StepperNext render={<button/>} onBeforeNext={guard} onGuardError={onError}>Continue</StepperNext>'}
  </section>
}
function App(){const [value,setValue]=React.useState("profile");const [owner,setOwner]=React.useState(0);swap=()=>setOwner(v=>v+1);return <StepperProvider steps={steps} value={value} onValueChange={v=>{events.push("owner:"+owner+":"+v);setValue(v)}}><p data-owner={owner}/><Controls/></StepperProvider>}
window.study={events,resolve:v=>resolve(v),reject:()=>reject(new Error("guard failure")),swap:()=>swap()};
createRoot(document.getElementById("root")).render(<App/>);`;
const options={absWorkingDir:here,bundle:true,platform:"browser",jsx:"automatic",minify:true,write:false,metafile:true,define:{"process.env.NODE_ENV":'"production"'},alias:{react:"react-19-2","react-dom":"react-dom-19-2"}};
const work=await mkdtemp(join(here,".work-guard-boundary-"));
try {
  for(const [name,source] of [["original",core],["gate",gate],["pure",pure]])await writeFile(join(work,name+".tsx"),source);
  const native='import * as React from "react";import {createRoot} from "react-dom/client";function App(){const [value,setValue]=React.useState("profile");return <section aria-label="Workspace"><p role="status">{value}</p><button type="button" disabled={value==="account"} onClick={()=>setValue("account")}>Back</button><button type="button" disabled={value==="review"} onClick={()=>setValue("review")}>Continue</button></section>}createRoot(document.getElementById("root")).render(<App/>);';
  const assets={};
  async function bundle(key,entry,keepNames=false){
    const file=join(work,key+".tsx");await writeFile(file,entry);
    const result=await build({...options,entryPoints:[file],keepNames});
    const bytes=result.outputFiles[0].contents;assets[key]=bytes;
    const deps={baseUi:0,cn:0,core:0};
    for(const [name,input] of Object.entries(Object.values(result.metafile.outputs)[0].inputs)){
      if(name.includes("node_modules/@base-ui/"))deps.baseUi+=input.bytesInOutput;
      if(name.includes("node_modules/cn/"))deps.cn+=input.bytesInOutput;
      if(/(?:original|gate|pure)\.tsx$/.test(name))deps.core+=input.bytesInOutput;
    }
    return {key,bytes:bytes.length,gzip:gzipSync(bytes).length,...deps};
  }
  const base=await bundle("native",native);
  console.log(JSON.stringify({...base,incremental:0}));
  for(const source of ["original","gate","pure"])for(const mode of ["hook","styled"]){
    const key=source+"-"+mode;const row=await bundle(key,fixture(mode,source));
    console.log(JSON.stringify({...row,incremental:row.gzip-base.gzip}));
  }
  // Production export metadata, including a component that is imported alone.
  for(const source of ["original","gate","pure"]){
    const key="names-"+source;
    const row=await bundle(key,`import {StepperNext,StepperProvider} from "./${source}";window.names=[StepperNext.displayName,StepperProvider.displayName,StepperNext.name,StepperProvider.name];`);
    console.log(JSON.stringify({...row,kind:"metadata"}));
  }
  // Smoke the actual candidate and both diagnostic alternatives using the
  // same intent scenarios, no CSS or browser performance claims.
  server=createServer((req,res)=>{
    const key=req.url.slice(1).split(".")[0];
    if(req.url.endsWith(".js")){res.setHeader("content-type","text/javascript");res.end(assets[key]);return}
    res.setHeader("content-type","text/html");res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script src="/'+key+'.js"></script></html>');
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.STEPPER_CHROMIUM_EXECUTABLE});
  const origin="http://127.0.0.1:"+server.address().port;
  for(const source of ["original","gate","pure"]){
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
    try{
      const page=await context.newPage();page.setDefaultTimeout(5000);
      await page.goto(origin+"/names-"+source);
      await page.waitForFunction(()=>window.names);
      const names = await page.evaluate(() => window.names);
      assert.deepEqual(names.slice(0, 2), source === "gate" ? [undefined, undefined] : ["StepperNext", "StepperProvider"]);
      console.log(JSON.stringify({source,names}));
      for(const mode of ["hook","styled"]){
        const errors=[];const listener=e=>errors.push(e.message);page.on("pageerror",listener);
        await page.goto(origin+"/"+source+"-"+mode);
        const next=page.getByRole("button",{name:"Continue"}),back=page.getByRole("button",{name:"Back"}),status=page.getByRole("status");
        await next.click();
        await page.evaluate(()=>window.study.reject());
        await next.waitFor();await page.waitForFunction(()=>!document.querySelector('button[aria-busy=true]'));
        assert.equal(await status.textContent(),"profile");
        assert((await page.evaluate(()=>window.study.events)).includes("guard-error"));
        await next.click();await back.click();await page.evaluate(()=>window.study.resolve(true));
        await page.waitForFunction(()=>!document.querySelector('button[aria-busy=true]'));
        assert.equal(await status.textContent(),"account");
        await next.click();await page.evaluate(()=>window.study.swap());await page.locator('[data-owner="1"]').waitFor({state:"attached"});await page.evaluate(()=>window.study.resolve(true));
        await page.waitForFunction(()=>document.querySelector('[role=status]').textContent==="profile");
        assert((await page.evaluate(()=>window.study.events)).includes("owner:1:profile"));
        assert.deepEqual(errors,[]);page.off("pageerror",listener);
        console.log(JSON.stringify({source,mode,passed:true}));
      }
    }finally{await context.close()}
  }
  console.log(JSON.stringify({revision:execFileSync("git",["rev-parse","HEAD"],{cwd:repo,encoding:"utf8"}).trim(),browser:browser.version(),passed:6}));
}finally{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));await rm(work,{recursive:true,force:true})}
