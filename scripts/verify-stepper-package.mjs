import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const read=path=>readFileSync(join(root,path),"utf8");
const json=path=>JSON.parse(read(path));
const canonical=read("components/ui/stepper.tsx").replace(/\r\n/g,"\n");
const publicItem=json("public/stepper.json");
const sourceItem=json("registry/default/ui/stepper.json");
const dependencies={"@base-ui/react":"^1.4.1",cn:"^0.5.2"};
assert.equal(canonical,read("registry/default/ui/stepper.tsx").replace(/\r\n/g,"\n"));
assert.deepEqual(json("public/registry.json").items.map(item=>item.name),["stepper"]);
assert.equal(publicItem.files.length,1);
assert.equal(sourceItem.files.length,1);
assert.equal(publicItem.files[0].target,"@ui/stepper.tsx");
assert.equal(publicItem.files[0].content,canonical);
assert.deepEqual(publicItem.dependencies,Object.entries(dependencies).map(([name,range])=>name+"@"+range));
assert.deepEqual(sourceItem.dependencies,publicItem.dependencies);
assert.deepEqual([...canonical.matchAll(/^import .* from "([^"]+)";$/gm)].map(x=>x[1]),["react","@base-ui/react/use-render","cn"]);

const version=process.env.STEPPER_NPM_RELEASE_VERSION ?? "0.9.0-beta.1";
const work=mkdtempSync(join(tmpdir(),"stepper-release-gate-"));
const tarRead=(pack,path)=>execFileSync("tar",["-xOf",pack.tarball,"package/"+path],{encoding:"utf8"});
const expectedFiles=["LICENSE","README.md","dist/core.d.ts","dist/core.js","dist/headless.d.ts","dist/headless.js","dist/styled.d.ts","dist/styled.js","package.json"].sort();
try{
  for(const release of [false,true]){
    const result=JSON.parse(execFileSync(process.execPath,[join(root,"scripts/build-stepper-package.mjs"),work,...(release?["--release-version="+version]:[])],{cwd:root,encoding:"utf8"}).trim().split("\n").at(-1));
    assert.deepEqual(result.files.slice().sort(),expectedFiles);
    const manifest=JSON.parse(tarRead(result,"package.json"));
    assert.equal(manifest.name,"@francozeta/stepper");
    assert.equal(manifest.version,release?version:"0.9.0-beta.0-research.2");
    assert.equal(manifest.private===true,!release);
    assert.deepEqual(manifest.publishConfig,release?{access:"public",tag:"beta"}:undefined);
    assert.deepEqual(manifest.dependencies,dependencies);
    assert.deepEqual(manifest.peerDependencies,{react:"^19.2.5","react-dom":"^19.2.5"});
    assert.equal(manifest.engines.node,">=22");
    assert.deepEqual(Object.keys(manifest.exports),[".","./styled","./headless"]);
    assert.deepEqual(manifest.exports["."],manifest.exports["./styled"]);
    for(const name of ["core","styled","headless"]){
      assert(tarRead(result,"dist/"+name+".js").startsWith('"use client"'));
      assert(tarRead(result,"dist/"+name+".d.ts").length>0);
    }
    assert(!/from ["'](?:@base-ui\/|cn["'])/.test(tarRead(result,"dist/core.js")));
    assert(!/from ["'](?:@base-ui\/|cn["'])/.test(tarRead(result,"dist/headless.js")));
    assert(tarRead(result,"dist/styled.js").includes('from "cn"'));
    console.log(JSON.stringify({version:manifest.version,private:manifest.private===true,bytes:result.bytes,files:result.files.length,registry:"one file",publication:"none"}));
  }
  assert.throws(()=>execFileSync(process.execPath,[join(root,"scripts/build-stepper-package.mjs"),work,"--release-version=1.0.0"],{cwd:root,stdio:"pipe"}));
}finally{rmSync(work,{recursive:true,force:true})}
