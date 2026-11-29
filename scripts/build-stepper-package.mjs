import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, writeFile, copyFile, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import ts from "typescript";

const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(import.meta.url);
const destination=resolve(process.argv[2] ?? join(root,"build","package"));
await mkdir(destination,{recursive:true});
const source=await readFile(join(root,"components/ui/stepper.tsx"),"utf8");
const ast=ts.createSourceFile("stepper.tsx",source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);

// One canonical registry source. The distribution boundary is an explicit
// declaration allowlist; no second handwritten navigation implementation.
const coreTypes=new Set(["StepperOrientation","StepperValue","StepperStepInput","StepperStep","StepperStepsValue","StepperNavigationGuard","StepperApi","StepperCollection","StepperContextValue","StepperProps","StepperProviderProps","StepperGuardErrorHandler","StepperNavigationOptions"]);
const coreValues=new Set(["isDevelopment","warnDev","findEnabledIndex","StepperContext","StepperCollectionContext","useStepperContext","useStepperCollection","useStepper","useStepperRoot","StepperProvider","useStepperNavigation"]);
const sharedTypes=["StepperOrientation","StepperValue","StepperStepInput","StepperStep","StepperStepsValue","StepperNavigationGuard","StepperApi","StepperProps","StepperProviderProps","StepperGuardErrorHandler","StepperNavigationOptions"];
const sharedValues=["isDevelopment","warnDev","findEnabledIndex","StepperContext","StepperCollectionContext","useStepperContext","useStepperCollection","useStepper","useStepperRoot","StepperProvider","useStepperNavigation"];
const publicTypes=["StepperOrientation","StepperValue","StepperStepInput","StepperStep","StepperStepsValue","StepperNavigationGuard","StepperApi","StepperProviderProps","StepperGuardErrorHandler","StepperNavigationOptions"];
const publicValues=["StepperProvider","useStepper","useStepperNavigation"];
const found=new Set();
const core=[],styled=[];
const text=node=>node.getText(ast);
for(const node of ast.statements){
  if(ts.isExpressionStatement(node)&&ts.isStringLiteral(node.expression))continue;
  if(ts.isImportDeclaration(node)){if(node.moduleSpecifier.text!=="react")styled.push(text(node));continue}
  if(ts.isExportDeclaration(node)){styled.push(text(node));continue}
  let name;
  if(ts.isFunctionDeclaration(node)||ts.isTypeAliasDeclaration(node))name=node.name?.text;
  else if(ts.isVariableStatement(node)){
    assert.equal(node.declarationList.declarations.length,1,"Review multi-binding declaration");
    name=node.declarationList.declarations[0].name.getText(ast);
  }else if(ts.isExpressionStatement(node)&&ts.isCallExpression(node.expression)&&node.expression.expression.getText(ast)==="setDisplayName"){
    styled.push(text(node));continue;
  }else throw new Error("Unclassified top-level statement: "+text(node).slice(0,100));
  if(coreTypes.has(name)||coreValues.has(name)){core.push(text(node));found.add(name)}
  else styled.push(text(node));
}
for(const name of [...coreTypes,...coreValues])assert(found.has(name),"Missing core declaration: "+name);
const preamble='"use client";\n\nimport * as React from "react";\n';
const exportList=(names,type=false)=>"export "+(type?"type ":"")+"{ "+names.join(", ")+" };";
const coreSource=preamble+core.join("\n\n")+'\n\nObject.assign(StepperProvider, { displayName: "StepperProvider" });\n'+exportList(sharedValues)+"\n"+exportList(sharedTypes)+"\n";
// The second export list is type-only (do not export erased runtime symbols).
const fixedCore=coreSource.replace(exportList(sharedTypes),exportList(sharedTypes,true));
const styledSource=preamble+'import { '+sharedValues.join(", ")+' } from "./core.js";\nimport type { '+sharedTypes.join(", ")+' } from "./core.js";\n'+styled.join("\n\n")+"\n";
const headlessSource='"use client";\nexport { '+publicValues.join(", ")+' } from "./core.js";\nexport type { '+publicTypes.join(", ")+' } from "./core.js";\n';
const work=await mkdtemp(join(root,"node_modules",".stepper-package-"));
try{
  const src=join(work,"src"),dist=join(work,"dist");
  await mkdir(src);
  for(const [name,body] of Object.entries({"core.tsx":fixedCore,"styled.tsx":styledSource,"headless.ts":headlessSource}))await writeFile(join(src,name),body);
  const config={compilerOptions:{target:"ES2022",lib:["ES2022","DOM","DOM.Iterable"],module:"ESNext",moduleResolution:"Bundler",jsx:"react-jsx",strict:true,skipLibCheck:true,declaration:true,noEmitOnError:true,rootDir:"src",outDir:"dist",types:["node","react","react-dom"]},include:["src/**/*"]};
  await writeFile(join(work,"tsconfig.json"),JSON.stringify(config));
  execFileSync(process.execPath,[require.resolve("typescript/bin/tsc"),"-p",join(work,"tsconfig.json")],{cwd:work,stdio:"inherit"});
  for(const name of ["core","styled","headless"]){
    assert((await readFile(join(dist,name+".js"),"utf8")).startsWith('"use client"'),name+" missing client directive");
    assert((await readFile(join(dist,name+".d.ts"),"utf8")).length>0);
  }
  const entry=name=>({types:"./dist/"+name+".d.ts",import:"./dist/"+name+".js",default:"./dist/"+name+".js"});
  const manifest={name:"@francozeta/stepper",version:"0.9.0-beta.0-research.2",private:true,description:"Composable progress and interruption-aware navigation for React.",license:"MIT",type:"module",sideEffects:false,types:"./dist/styled.d.ts",exports:{".":entry("styled"),"./styled":entry("styled"),"./headless":entry("headless")},files:["dist","README.md","LICENSE"],peerDependencies:{react:"^19.2.5","react-dom":"^19.2.5"},dependencies:{"@base-ui/react":"^1.4.1",cn:"^0.5.2"},repository:{type:"git",url:"git+https://github.com/francozeta/stepper.git"},homepage:"https://francozeta-stepper.vercel.app"};
  await writeFile(join(work,"package.json"),JSON.stringify(manifest,null,2)+"\n");
  await copyFile(join(root,"LICENSE"),join(work,"LICENSE"));
  await writeFile(join(work,"README.md"),"# Stepper (private release candidate)\n\nRoot and /styled exports the existing styled API; /headless exports StepperProvider, useStepper and useStepperNavigation. Both share one runtime context. Styled consumers must include package classes in Tailwind scanning; the registry remains the source-owned option. This ESM-only candidate targets React 19 and is not published.\n");
  const pack=JSON.parse(execFileSync("npm",["pack",work,"--json","--pack-destination",destination],{cwd:work,encoding:"utf8",stdio:["ignore","pipe","inherit"]}))[0];
  console.log(JSON.stringify({tarball:join(destination,pack.filename),bytes:pack.size,unpackedBytes:pack.unpackedSize,files:pack.files.map(f=>f.path)}));
}finally{await rm(work,{recursive:true,force:true})}
