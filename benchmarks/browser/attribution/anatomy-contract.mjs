import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright";

const here=dirname(fileURLToPath(import.meta.url));
const repo=join(here,"../../..");
const work=await mkdtemp(join(here,".work-anatomy-"));
const require=createRequire(import.meta.url);
let browser,server;
try {
  const core=await readFile(join(repo,"components/ui/stepper.tsx"),"utf8");
  const labSource=await readFile(join(repo,"components/stepper-anatomy-lab.tsx"),"utf8");
  const coreImport='"@/components/ui/stepper"';
  assert(labSource.includes(coreImport),"Anatomy lab core import changed");
  const lab=labSource.replace(coreImport,'"./core"');
  const globals=await readFile(join(repo,"app/globals.css"),"utf8");
  const start=globals.indexOf("@custom-variant dark"),end=globals.indexOf("@keyframes");
  assert(start>=0&&end>start);
  const write=(name,content)=>writeFile(join(work,name),content);
  await write("core.tsx",core);
  await write("lab.tsx",lab);
  const imports='import * as React from "react"; import { StepperAnatomyLab } from "./lab";';
  await write("server.tsx",imports+'import {renderToString} from "react-dom/server"; function Root(){return <StepperAnatomyLab/>} export const html=renderToString(<Root/>);');
  await write("client.tsx",imports+'import {hydrateRoot} from "react-dom/client"; function Root(){React.useEffect(()=>{window.ready=true},[]);return <StepperAnatomyLab/>} hydrateRoot(document.getElementById("root"),<Root/>,{onRecoverableError:e=>window.hydrationErrors.push(e.message)});');
  await write("styles.input.css",'@import "tailwindcss" source(none);\n@source "./core.tsx";\n@source "./lab.tsx";\n'+globals.slice(start,end));
  execFileSync(join(here,"node_modules/.bin/tailwindcss"),["-i","styles.input.css","-o","styles.css","--minify"],{cwd:work,stdio:["ignore","ignore","inherit"]});
  const opts={absWorkingDir:here,bundle:true,jsx:"automatic",minify:true,define:{"process.env.NODE_ENV":'"production"'},alias:{react:"react-19-2","react-dom":"react-dom-19-2"}};
  await build({...opts,entryPoints:[join(work,"server.tsx")],outfile:join(work,"server.cjs"),platform:"node",format:"cjs"});
  await build({...opts,entryPoints:[join(work,"client.tsx")],outfile:join(work,"client.js"),platform:"browser"});
  const {html}=require(join(work,"server.cjs"));
  assert(html.includes("Name your workspace")&&!html.includes('data-slot="stepper-list"'));
  const js=await readFile(join(work,"client.js")),css=await readFile(join(work,"styles.css"));
  server=createServer((req,res)=>{
    if(req.url==="/client.js"){res.setHeader("content-type","text/javascript");res.end(js)}
    else if(req.url==="/styles.css"){res.setHeader("content-type","text/css");res.end(css)}
    else{res.setHeader("content-type","text/html");res.end('<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/styles.css"><div id="root">'+html+'</div><script>window.hydrationErrors=[]</script><script src="/client.js"></script></html>')}
  });
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  browser=await chromium.launch({headless:true,executablePath:process.env.STEPPER_CHROMIUM_EXECUTABLE});
  for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
    const context=await browser.newContext({viewport,reducedMotion:viewport.width===390?"reduce":"no-preference",hasTouch:viewport.width===390});
    try{
      const page=await context.newPage();page.setDefaultTimeout(5000);const errors=[];page.on("pageerror",e=>errors.push(e.message));
      await page.goto("http://127.0.0.1:"+server.address().port);
      await page.waitForFunction(()=>window.ready===true);
      assert.deepEqual(await page.evaluate(()=>window.hydrationErrors),[]);
      assert.equal(await page.locator('[data-slot="stepper"],[data-slot="stepper-list"],[data-slot="stepper-indicator"],[data-slot="stepper-separator"],[style*="--stepper-progress"]').count(),0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      for(const title of ["No rail","Progress as information","Outline"]){
        const section=page.getByRole("region",{name:title,exact:true});
        const back=section.getByRole("button",{name:"Back",exact:true}),next=section.getByRole("button",{name:"Continue",exact:true});
        assert(await back.isDisabled());
        await next.click();await section.getByRole("alert").waitFor();
        await section.getByLabel("Workspace name").fill("Soma");
        await next.click();await section.getByLabel("Location").waitFor();
        await section.getByLabel("Location").fill("Lima");
        await next.click();await section.getByRole("heading",{name:"Review your setup"}).waitFor();
        assert(await section.getByText("Soma",{exact:true}).isVisible());assert(await section.getByText("Lima",{exact:true}).isVisible());
        await back.click();assert.equal(await section.getByLabel("Location").inputValue(),"Lima");
        await back.click();assert.equal(await section.getByLabel("Workspace name").inputValue(),"Soma");
        await next.focus();await next.press("Enter");await section.getByLabel("Location").waitFor();
        await next.click();await section.getByRole("button",{name:"Confirm"}).click();
        await section.getByRole("heading",{name:"Workspace ready"}).waitFor();
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        console.log(JSON.stringify({width:viewport.width,surface:title,passed:true}));
      }
      assert.deepEqual(errors,[]);assert.deepEqual(await page.evaluate(()=>window.hydrationErrors),[]);
    }finally{await context.close()}
  }
  console.log(JSON.stringify({browser:browser.version(),ssr:true,hydration:true,flows:6,rootless:true,overflow:false}));
}finally{
  try {
    await browser?.close();
  } finally {
    try {
      if(server)await new Promise(resolve=>server.close(resolve));
    } finally {
      await rm(work,{recursive:true,force:true});
    }
  }
}
