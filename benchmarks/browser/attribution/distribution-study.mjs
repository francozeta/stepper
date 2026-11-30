import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "../../..");
const work = await mkdtemp(join(here, ".work-distribution-"));
const hash = value => createHash("sha256").update(value).digest("hex");
const steps = 'const steps = [{value:"workspace"},{value:"location"},{value:"review"}] as const;';
const common = `function Flow({api, guarded=false}) {
  const [draft,setDraft]=React.useState("");
  const [error,setError]=React.useState(false);
  const valid=()=>{const ok=draft.trim().length>0;setError(!ok);return ok};
  return <section aria-label="Workspace setup">
    <p role="status">{api.value} ({api.currentIndex+1}/3)</p>
    <label>Workspace<input value={draft} onChange={e=>setDraft(e.target.value)}/></label>
    {error && <p role="alert">Enter a workspace.</p>}
    {guarded ? <><StepperPrevious render={<button/>}>Back</StepperPrevious><StepperNext render={<button/>} onBeforeNext={valid}>Continue</StepperNext></> :
    <><button type="button" disabled={!api.canGoPrevious} onClick={api.goPrevious}>Back</button><button type="button" disabled={!api.canGoNext} onClick={()=>{if(valid())api.goNext()}}>Continue</button></>}
  </section>
}`;
const native = `function App(){const [index,setIndex]=React.useState(0);return <Flow api={{value:steps[index].value,currentIndex:index,canGoPrevious:index>0,canGoNext:index<2,goPrevious:()=>setIndex(i=>Math.max(0,i-1)),goNext:()=>setIndex(i=>Math.min(2,i+1))}}/>}`;
function fixture(mode, specifier) {
  const header = 'import * as React from "react"; import {createRoot} from "react-dom/client";';
  if(mode==="native") return header+steps+common.replace(/\{guarded \? <><StepperPrevious[\s\S]*?<\/\> :\s*/, "{false ? null : ")+native+'createRoot(document.getElementById("root")).render(<App/>);';
  const root=mode.startsWith("classic")?"Stepper":"StepperProvider";
  const guarded=mode.endsWith("guards");
  return header+`import {${root},useStepper${guarded?",StepperNext,StepperPrevious":""}} from "${specifier}";`+steps+
    (guarded?common:common.replace(/\{guarded \? <><StepperPrevious[\s\S]*?<\/\> :\s*/, "{false ? null : "))+
    `function Content(){return <Flow api={useStepper()} guarded={${guarded}}/>} function App(){return <${root} steps={steps} defaultValue="workspace"><Content/></${root}>} createRoot(document.getElementById("root")).render(<App/>);`;
}
const modes=["native","classic-hooks","provider-hooks","classic-guards","provider-guards"];
try {
  const core=await readFile(join(repo,"components/ui/stepper.tsx"),"utf8");
  // Diagnostic: replace opaque side-effect calls with direct component metadata
  // assignments; esbuild may discard unused components without losing names.
  const direct=core.replace(/function setDisplayName\(component: object, displayName: string\) \{\n[\s\S]*?\n\}\n/,"").replace(/^setDisplayName\((\w+), ("[^"]+")\);$/gm,process.argv.includes("--gate-display-names")
    ? 'if (process.env.NODE_ENV !== "production") { $1.displayName = $2; }'
    : "$1.displayName = $2;");
  assert.notEqual(direct,core);assert(!direct.includes("setDisplayName("));
  await writeFile(join(work,"original.tsx"),core);
  await writeFile(join(work,"direct.tsx"),direct);
  const opts={absWorkingDir:here,bundle:true,platform:"browser",jsx:"automatic",minify:true,write:false,metafile:true,define:{"process.env.NODE_ENV":'"production"'},alias:{react:"react-19-2","react-dom":"react-dom-19-2"}};
  async function measure(mode,source,specifier,dir=work) {
    const entry=join(dir,"entry.tsx");
    await writeFile(entry,fixture(mode,specifier));
    const result=await build({...opts,entryPoints:[entry]});
    const output=result.outputFiles[0].contents;
    const inputs=Object.values(result.metafile.outputs)[0].inputs;
    const dependencyBytes={baseUi:0,cn:0,core:0};
    for(const [name,input] of Object.entries(inputs)){
      const bytes=input.bytesInOutput;
      if(name.includes("node_modules/@base-ui/"))dependencyBytes.baseUi+=bytes;
      if(name.includes("node_modules/cn/"))dependencyBytes.cn+=bytes;
      if(/(?:original|direct)\.tsx$|node_modules\/@francozeta\/stepper\/index\.mjs$/.test(name))dependencyBytes.core+=bytes;
    }
    return {source,mode,bytes:output.length,gzip:gzipSync(output).length,dependencyBytes};
  }
  const rows=[];
  rows.push(await measure("native","native","./original"));
  for(const source of ["original","direct"])for(const mode of modes.slice(1)){
    const row=await measure(mode,source,"./"+source);
    rows.push(row);
  }
  // Disposable npm consumer. One module serves both exports; never publish.
  // Peer-only declarations are for this isolated probe, not a release policy.
  const stage=join(work,"package"),consumer=join(work,"consumer");
  await mkdir(stage);await mkdir(consumer);
  const compiled=await transform(direct,{loader:"tsx",format:"esm",jsx:"automatic",target:"es2022"});
  assert(compiled.code.startsWith('"use client"'));
  await writeFile(join(stage,"index.mjs"),compiled.code);
  await writeFile(join(stage,"package.json"),JSON.stringify({name:"@francozeta/stepper",version:"0.9.0-beta.0-research.1",private:true,type:"module",sideEffects:false,files:["index.mjs"],exports:{".":"./index.mjs","./styled":"./index.mjs"},peerDependencies:{react:"^19.2.5","react-dom":"^19.2.5","@base-ui/react":"^1.4.1",cn:"^0.5.2"}},null,2));
  await writeFile(join(consumer,"package.json"),JSON.stringify({name:"stepper-consumer-probe",version:"0.0.0",private:true,type:"module"}));
  const packed=JSON.parse(execFileSync("npm",["pack",stage,"--json","--pack-destination",work],{cwd:work,encoding:"utf8",stdio:["ignore","pipe","inherit"]}))[0];
  execFileSync("npm",["install","--offline","--ignore-scripts","--legacy-peer-deps","--no-audit","--no-fund",join(work,packed.filename)],{cwd:consumer,stdio:"ignore"});
  for(const mode of modes.slice(1))rows.push(await measure(mode,"packed",mode.startsWith("classic")?"@francozeta/stepper/styled":"@francozeta/stepper",consumer));
  const base=rows[0].gzip;
  // Keep each output record bounded; do not concatenate a large JSON dump.
  for(const source of ["native","original","direct","packed"]){
    console.log(JSON.stringify({source,fields:["mode","bytes","gzip","baseUiBytes","cnBytes","coreBytes","incrementalGzip"],rows:rows.filter(row=>row.source===source).map(row=>[row.mode,row.bytes,row.gzip,row.dependencyBytes.baseUi,row.dependencyBytes.cn,row.dependencyBytes.core,row.gzip-base])}));
  }
  console.log(JSON.stringify({revision:execFileSync("git",["rev-parse","HEAD"],{cwd:repo,encoding:"utf8"}).trim(),sourceSha256:hash(core),packSourceSha256:hash(direct),lockSha256:hash(await readFile(join(here,"package-lock.json"))),node:process.version,gateDisplayNames:process.argv.includes("--gate-display-names"),pack:{bytes:packed.size,unpackedBytes:packed.unpackedSize,files:packed.files.map(x=>x.path)},rows:rows.length}));
}finally{await rm(work,{recursive:true,force:true})}
