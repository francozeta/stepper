import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const here=dirname(fileURLToPath(import.meta.url));
const repo=join(here,"../../..");
const baseline=process.argv[2] || "1f08c99d08d1652d72a6bf585a9e57bfaa545379";
const work=await mkdtemp(join(here,".work-contract-"));
let browser,server;
const result={baseline,candidate:execFileSync("git",["rev-parse","HEAD"],{cwd:repo,encoding:"utf8"}).trim(),cases:[]};
try {
  const fixture=await readFile(join(here,"navigation-contract.tsx.txt"),"utf8");
  const core=await readFile(join(repo,"components/ui/stepper.tsx"),"utf8");
  const installed=JSON.parse(await readFile(join(repo,"public/stepper.json"),"utf8")).files.find(f=>f.path==="registry/default/ui/stepper.tsx").content;
  assert.equal(installed,core,"Registry source drift");
  assert.equal(core,execFileSync("git",["show",result.candidate+":components/ui/stepper.tsx"],{cwd:repo,encoding:"utf8"}),"Working-tree core differs from candidate SHA");
  await writeFile(join(work,"fixture.tsx"),fixture);
  const assets={};
  for(const [name,source] of [["baseline",execFileSync("git",["show",baseline+":components/ui/stepper.tsx"],{cwd:repo,encoding:"utf8"})],["candidate",installed]]){
    await writeFile(join(work,"core.tsx"),source);
    await build({absWorkingDir:here,entryPoints:[join(work,"fixture.tsx")],outfile:join(work,name+".js"),bundle:true,platform:"browser",jsx:"automatic",minify:true,define:{"process.env.NODE_ENV":'"production"'},alias:{react:"react-19-2","react-dom":"react-dom-19-2"}});
    assets[name]=await readFile(join(work,name+".js"));
  }
  server=createServer((req,res)=>{
    const name=req.url.startsWith("/candidate")?"candidate":"baseline";
    if(req.url.includes(".js")){res.setHeader("content-type","text/javascript");res.end(assets[name]);return}
    res.setHeader("content-type","text/html");
    res.end('<!doctype html><html><div id="root"></div><script>window.__candidate='+String(name==="candidate")+'</script><script src="/'+name+'.js"></script></html>');
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.STEPPER_CHROMIUM_EXECUTABLE});
  result.browser=browser.version();
  const origin="http://127.0.0.1:"+server.address().port;
  const cases=[
    ["latest-owner","native",async(page,go)=>{await go.click();await page.evaluate(()=>{window.contract.swap();window.contract.resolve(true)});await page.locator('[data-panel="review"]').waitFor();const e=await page.evaluate(()=>window.contract.events);assert(e.includes("owner:1:review")&&!e.includes("owner:0:review"),JSON.stringify(e))}],
    ["rejection-retry","native",async(page,go,errors)=>{await go.click();await page.evaluate(()=>window.contract.reject());await page.waitForFunction(()=>!document.querySelector('[data-slot="stepper-next"]').hasAttribute("aria-busy"));assert(await page.locator('[data-panel="profile"]').isVisible());const e=await page.evaluate(()=>window.contract.events);await go.click();await page.evaluate(()=>window.contract.resolve(true));await page.locator('[data-panel="review"]').waitFor();assert(e.includes("guard-error")&&!errors.length,JSON.stringify({e,errors}))}],
    ["sync-throw","native",async(page,go,errors)=>{await page.evaluate(()=>window.contract.mode("throw"));await go.click();await page.waitForFunction(()=>!document.querySelector('[data-slot="stepper-next"]').hasAttribute("aria-busy"));assert(await page.locator('[data-panel="profile"]').isVisible());const e=await page.evaluate(()=>window.contract.events);assert(e.includes("guard-error")&&!errors.length,JSON.stringify({e,errors}))}],
    ["stale-rejection","native",async(page,go,errors)=>{await go.click();await page.getByRole("button",{name:"Back",exact:true}).click();await page.evaluate(()=>window.contract.reject());await page.waitForFunction(()=>!document.querySelector('[data-slot="stepper-next"]').hasAttribute("aria-busy"));assert(await page.locator('[data-panel="account"]').isVisible());const e=await page.evaluate(()=>window.contract.events);assert(!e.includes("guard-error")&&!errors.length,JSON.stringify({e,errors}))}],
    ...["render","legacy"].map(host=>["link-"+host,host,async(page,go)=>{await go.click();assert(!page.url().endsWith("#escaped"),"Native navigation escaped before guard");await page.evaluate(()=>window.contract.resolve(false));await page.waitForFunction(()=>!document.querySelector('[data-slot="stepper-next"]').hasAttribute("aria-busy"));assert(await page.locator('[data-panel="profile"]').isVisible());await go.click();await page.evaluate(()=>window.contract.resolve(true));await page.locator('[data-panel="review"]').waitFor();assert(!page.url().endsWith("#escaped"),"Native navigation escaped after guard")}]),
    ["stale-success","native",async(page,go)=>{await go.click();await page.getByRole("button",{name:"Back",exact:true}).click();await page.evaluate(()=>window.contract.resolve(true));await page.waitForFunction(()=>!document.querySelector('[data-slot="stepper-next"]').hasAttribute("aria-busy"));assert(await page.locator('[data-panel="account"]').isVisible())}],
    ["keyboard-focus","native",async(page)=>{const trigger=page.getByRole("button",{name:/Step 2:.*profile/i});await trigger.focus();await trigger.press("ArrowRight");assert(await page.getByRole("button",{name:/Step 3:.*review/i}).evaluate(el=>el===document.activeElement));assert(await page.locator('[data-panel="profile"]').isVisible())}]
  ];
  for(const name of ["baseline","candidate"])for(const [scenario,host,check] of cases){
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce",hasTouch:true});
    const page=await context.newPage();page.setDefaultTimeout(3500);
    const errors=[];page.on("pageerror",e=>errors.push(e.message));
    let error;
    try{await page.goto(origin+"/"+name+"?host="+host);const go=page.getByText("Go",{exact:true});await go.waitFor();await check(page,go,errors);assert.deepEqual(errors,[])}
    catch(e){error=String(e.message).slice(0,250)}
    finally{await context.close()}
    const record={revision:name,scenario,passed:!error,...(error?{error}:{})};result.cases.push(record);console.log(JSON.stringify(record));
  }
  console.log(JSON.stringify({baseline:result.baseline,candidate:result.candidate,browser:result.browser,passed:result.cases.filter(c=>c.revision==="candidate"&&c.passed).length,total:cases.length}));
  if(result.cases.some(c=>c.revision==="candidate"&&!c.passed))process.exitCode=1;
} finally {
  await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));await rm(work,{recursive:true,force:true});
}
