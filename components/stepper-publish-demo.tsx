"use client";

import * as React from "react";
import { ArrowDownLeft, ArrowLeft, ArrowUpRight, Check, Globe2, Lock, RotateCcw, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { Stepper, useStepper } from "@/components/ui/stepper";

const states = [
  { value: "draft" },
  { value: "checking" },
  { value: "approval" },
  { value: "published" },
] as const;

type State = (typeof states)[number]["value"];
const initialDomain = "studio.example.com";
const domainPattern = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+example\.com$/i;
const primary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#ef4035] px-4 text-sm font-medium text-white transition-colors hover:bg-[#d92e24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef4035] disabled:opacity-40";
const secondary = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ef4035]";

function PublishSurface() {
  const { value, setValue } = useStepper<State>();
  const [domain, setDomain] = React.useState(initialDomain);
  const [visibility, setVisibility] = React.useState<"public" | "private">("public");
  const [attempted, setAttempted] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const previous = React.useRef(value);
  const reduceMotion = useReducedMotion();
  const id = React.useId();
  const valid = domainPattern.test(domain.trim());

  React.useEffect(() => {
    if (previous.current !== value) {
      previous.current = value;
      heading.current?.focus({ preventScroll: true });
    }
  }, [value]);

  React.useEffect(() => {
    if (value !== "checking") return;
    const timer = window.setTimeout(() => setValue("approval"), 1800);
    return () => window.clearTimeout(timer);
  }, [value, setValue]);

  function prepare(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (valid) setValue(visibility === "public" ? "checking" : "approval");
  }

  function reset() {
    setDomain(initialDomain);
    setVisibility("public");
    setAttempted(false);
    setValue("draft");
  }

  return (
    <div className="grid overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0d] md:grid-cols-[1.1fr_1fr]">
      <div className="relative flex min-h-64 flex-col overflow-hidden border-b border-white/10 bg-[#131313] p-5 sm:p-8 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span className="flex items-center gap-2"><span className="size-2 rounded-sm bg-[#ef4035]" /> Studio</span>
          <span className="font-mono">INTERACTIVE PREVIEW</span>
        </div>
        <div className="my-auto pt-8">
          <div className="overflow-hidden rounded-lg border border-white/10 bg-[#1a1a1a] shadow-2xl shadow-black/30">
            <div className="flex min-w-0 items-center gap-3 border-b border-white/10 px-3 py-2.5">
              <span aria-hidden="true" className="flex shrink-0 gap-1"><span className="size-1.5 rounded-full bg-zinc-600" /><span className="size-1.5 rounded-full bg-zinc-600" /><span className="size-1.5 rounded-full bg-zinc-600" /></span>
              <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded bg-black/25 px-2 py-1 text-[10px] text-zinc-400"><Lock className="size-2.5 shrink-0" aria-hidden="true" /><span className="truncate">{domain || initialDomain}</span></span>
            </div>
            <div className="relative flex aspect-[1.65] items-center justify-center overflow-hidden bg-[#e9e6df] p-6 text-[#24211e]">
              <div aria-hidden="true" className="absolute -right-12 -top-16 size-52 rotate-[-22deg] rounded-[45%] border-[28px] border-[#d3cfc6]" />
              <div className="relative w-full">
                <p className="font-mono text-[9px] uppercase tracking-[0.2em]">Independent practice</p>
                <p className="mt-3 font-serif text-4xl leading-[0.9] tracking-tight sm:text-5xl">Things take<br />shape.</p>
                <div aria-hidden="true" className="mt-4 h-px w-12 bg-[#ef4035]" />
              </div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-zinc-400">
            <span>Website preview</span>
            <span className="flex items-center gap-1.5"><span className={value === "published" ? "size-1.5 rounded-full bg-emerald-400" : "size-1.5 rounded-full bg-zinc-500"} />{value === "published" ? "Published (demo)" : "Draft"}</span>
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-col p-5 sm:p-8 md:min-h-[440px]">
        <div className="mb-8 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-400">Publish website</span>
          <button type="button" onClick={reset} aria-label="Reset demo" className="grid size-8 place-items-center rounded-md text-zinc-500 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-[#ef4035]"><RotateCcw className="size-3.5" /></button>
        </div>

        <motion.div key={value} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }} className="flex flex-1 flex-col">
          {value === "draft" && (
            <form onSubmit={prepare} noValidate className="flex flex-1 flex-col">
              <h3 ref={heading} tabIndex={-1} className="text-2xl font-medium tracking-tight text-white outline-none">Make it public.</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">Choose where your work will live.</p>
              <label htmlFor={id} className="mt-6 text-xs font-medium text-zinc-300">Domain</label>
              <div className="mt-2 flex items-center gap-2 rounded-md border border-white/15 bg-white/[0.025] px-3 focus-within:border-[#ef4035]">
                <Globe2 className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
                <input id={id} value={domain} onChange={(event) => setDomain(event.target.value)} aria-invalid={attempted && !valid} aria-describedby={attempted && !valid ? id + "-error" : undefined} autoComplete="off" spellCheck={false} className="h-11 min-w-0 flex-1 bg-transparent text-sm text-white outline-none" />
              </div>
              {attempted && !valid && <p id={id + "-error"} role="alert" className="mt-2 text-xs text-red-300">Use a subdomain of example.com.</p>}
              <fieldset className="mt-5">
                <legend className="mb-2 text-xs font-medium text-zinc-300">Access</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(["public", "private"] as const).map((option) => (
                    <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-white/10 px-3 text-sm text-zinc-300 has-[:checked]:border-white/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#ef4035]">
                      <input type="radio" name={id + "-access"} checked={visibility === option} onChange={() => setVisibility(option)} className="size-3.5 accent-[#ef4035]" />
                      {option === "public" ? "Public" : "Private"}
                    </label>
                  ))}
                </div>
              </fieldset>
              <button className={primary + " mt-6 w-full"} type="submit">Prepare publication <ArrowUpRight className="size-4" aria-hidden="true" /></button>
            </form>
          )}

          {value === "checking" && (
            <div className="flex flex-1 flex-col justify-center">
              <span className="mb-5 grid size-11 place-items-center rounded-lg border border-white/10 bg-white/5 text-[#ef4035]"><Sparkles className="size-5" aria-hidden="true" /></span>
              <h3 ref={heading} tabIndex={-1} className="text-2xl font-medium tracking-tight text-white outline-none">Checking your domain.</h3>
              <p role="status" className="mt-2 text-sm leading-6 text-zinc-400">The simulated assistant is preparing your publication.</p>
              <div className="my-6 flex items-center gap-3 rounded-md border border-white/10 p-3 text-sm text-zinc-300"><span className="size-2 shrink-0 rounded-full bg-[#ef4035] motion-safe:animate-pulse" />{domain}</div>
              <button type="button" className={secondary + " self-start"} onClick={() => setValue("draft")}><ArrowLeft className="size-4" aria-hidden="true" /> Interrupt and edit</button>
            </div>
          )}

          {value === "approval" && (
            <div className="flex flex-1 flex-col">
              <span className="mb-4 flex items-center gap-2 text-xs font-medium text-zinc-400"><Sparkles className="size-3.5 text-[#ef4035]" aria-hidden="true" /> Ready for approval</span>
              <h3 ref={heading} tabIndex={-1} className="text-2xl font-medium tracking-tight text-white outline-none">Looks good to go.</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">Nothing is published until you approve it.</p>
              <dl className="my-6 divide-y divide-white/10 rounded-md border border-white/10">
                <div className="flex items-center justify-between gap-3 p-3 text-sm"><dt className="text-zinc-400">Domain</dt><dd className="min-w-0 break-all text-right text-zinc-100">{domain}</dd></div>
                <div className="flex items-center justify-between gap-3 p-3 text-sm"><dt className="text-zinc-400">Access</dt><dd className="capitalize text-zinc-100">{visibility}</dd></div>
                <div className="flex items-center justify-between gap-3 p-3 text-sm"><dt className="text-zinc-400">Check</dt><dd className="flex items-center gap-1.5 text-zinc-100"><Check className="size-3.5 text-emerald-400" aria-hidden="true" /> {visibility === "public" ? "Simulated pass" : "Not required"}</dd></div>
              </dl>
              <div className="mt-auto flex flex-wrap justify-between gap-2">
                <button type="button" className={secondary} onClick={() => setValue("draft")}>Edit settings</button>
                <button type="button" className={primary} onClick={() => setValue("published")}>Approve & publish <ArrowUpRight className="size-4" aria-hidden="true" /></button>
              </div>
            </div>
          )}

          {value === "published" && (
            <div className="flex flex-1 flex-col items-center justify-center text-center">
              <div className="mb-6 grid size-16 place-items-center rounded-full border border-emerald-400/20 bg-emerald-400/5 text-emerald-300"><Check className="size-7" strokeWidth={1.5} aria-hidden="true" /></div>
              <h3 ref={heading} tabIndex={-1} className="text-3xl font-medium tracking-tight text-white outline-none">It's live.</h3>
              <p className="mt-2 break-all text-sm text-zinc-300">{domain}</p>
              <p className="mt-3 text-xs leading-5 text-zinc-400">Demo only. No website was actually published.</p>
              <button type="button" className={secondary + " mt-6"} onClick={reset}><ArrowDownLeft className="size-4" aria-hidden="true" /> Try again</button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export function StepperPublishDemo() {
  return (
    <Stepper steps={states} defaultValue="draft" className="gap-0">
      <PublishSurface />
    </Stepper>
  );
}
