"use client";

import * as React from "react";
import { Check, ScanLine } from "lucide-react";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperTrigger,
  StepperIndicator,
  StepperLabel,
  StepperList,
  StepperNext,
  StepperPrevious,
  type StepperStepsValue,
} from "@/components/ui/stepper";

const steps = [
  { value: "details" },
  { value: "preferences" },
  { value: "review" },
] as const;
type Stage = StepperStepsValue<typeof steps>;
const labels: Record<Stage, string> = { details: "Details", preferences: "Preferences", review: "Review" };
const controlClass = "min-h-11 rounded-full";
type Presentation = "steps" | "meter" | "outline";
const presentations = [{ value: "steps", label: "Steps" }, { value: "meter", label: "Meter" }, { value: "outline", label: "Outline" }] as const;
const panelClass = "grid min-h-40 content-start gap-3 border-0 bg-transparent p-0 shadow-none";

// This demo simulates an application-owned check, not a real backend.
function checkPreferences() {
  return new Promise<boolean>(resolve => window.setTimeout(() => resolve(true), 1000));
}

function DemoFlow({ check, presentation, inspect }: { check: () => Promise<boolean>; presentation: Presentation; inspect: boolean }) {
  const [stage, setStage] = React.useState<Stage>("details");
  const [name, setName] = React.useState("Studio");
  const [updates, setUpdates] = React.useState(true);
  const id = React.useId();
  const index = steps.findIndex(step => step.value === stage);

  return (
    <Stepper steps={steps} value={stage} onValueChange={setStage} className="gap-5">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground">Workspace setup</span>
        <span className="font-mono tabular-nums text-[var(--stepper-brand)]">0{index + 1} / 0{steps.length}</span>
      </div>
      <div className="stepper-specimen-rail relative grid min-h-[8.5rem] content-center py-7">
        {presentation === "steps" && (
          <StepperList className="overflow-visible pb-0">
            {steps.map((step, position) => (
              <StepperItem key={step.value} value={step.value} defaultTrigger={false} className="min-w-0 sm:min-w-0">
                <StepperTrigger>
                  <StepperIndicator />
                  <StepperLabel>{labels[step.value]}</StepperLabel>
                </StepperTrigger>
                {inspect && <span aria-hidden="true" className={`specimen-note ${position === 2 ? "specimen-note-below" : "specimen-note-above"}`}>{["Indicator", "Trigger", "Label"][position]}</span>}
                {inspect && position === 0 && <span aria-hidden="true" className="specimen-note specimen-connector-note">Connector</span>}
              </StepperItem>
            ))}
          </StepperList>
        )}
        {presentation === "meter" && (
          <div className="grid gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-lg font-medium tracking-tight">{labels[stage]}</span>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">0{index + 1} / 0{steps.length}</span>
            </div>
            <div role="progressbar" aria-label="Current stage" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1} className="relative grid grid-cols-3 gap-1" data-specimen-meter="">
              {steps.map((step, position) => (
                <span key={step.value} aria-hidden="true" data-specimen-track="" className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span data-specimen-fill="" className="block h-full origin-left rounded-full bg-foreground transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${position <= index ? 1 : 0})` }} />
                </span>
              ))}
            </div>
            {inspect && <div aria-hidden="true" className="flex justify-between font-mono text-[11px] text-[var(--stepper-brand)]"><span>Fill</span><span>Track</span></div>}
          </div>
        )}
        {presentation === "outline" && (
          <ol aria-label="Setup stages" data-specimen-outline="" className="grid gap-2 text-xs">
            {steps.map((step, position) => (
              <li key={step.value} aria-current={step.value === stage ? "step" : undefined} className="flex items-center gap-2">
                <span aria-hidden="true" className={`grid size-4 shrink-0 place-items-center rounded-full border ${position < index ? "border-foreground bg-foreground text-background" : position === index ? "border-foreground" : "border-border"}`}>{position < index ? <Check className="size-3" /> : position === index ? <span className="size-1.5 rounded-full bg-foreground" /> : null}</span>
                <span className={position === index ? "font-medium text-foreground" : "text-muted-foreground"}>{labels[step.value]}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div data-specimen-panel="" className="relative border-t border-border pt-5">
        <span aria-hidden="true" className="specimen-panel-note">Panel</span>
        <StepperContent value="details" aria-label="Workspace details" className={panelClass}>
          <h2 className="text-base font-medium tracking-tight">Name your workspace</h2>
          <label htmlFor={id + "-name"} className="text-sm text-muted-foreground">Workspace name</label>
          <input id={id + "-name"} value={name} onChange={event => setName(event.target.value)} className="h-11 w-full rounded-md border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </StepperContent>
        <StepperContent value="preferences" aria-label="Workspace preferences" className={panelClass}>
          <h2 className="text-base font-medium tracking-tight">Make it yours</h2>
          <label className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-border px-3">
            <span className="text-sm">Receive workspace updates</span>
            <input type="checkbox" checked={updates} onChange={event => setUpdates(event.target.checked)} className="size-4 shrink-0 accent-foreground" />
          </label>
          <p className="text-xs leading-5 text-muted-foreground">Continue simulates a remote check. Back stays available.</p>
        </StepperContent>
        <StepperContent value="review" aria-label="Workspace review" className={panelClass}>
          <h2 className="text-base font-medium tracking-tight">Review your setup</h2>
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Workspace</dt><dd className="max-w-44 break-all text-right">{name.trim() || "Untitled"}</dd>
            <dt className="text-muted-foreground">Updates</dt><dd>{updates ? "On" : "Off"}</dd>
          </dl>
          <p className="text-xs text-muted-foreground">Local demo. Nothing is submitted.</p>
        </StepperContent>
      </div>
      <div data-specimen-navigation="" className="relative flex items-center justify-between gap-3">
        <span aria-hidden="true" className="specimen-nav-note">Navigation</span>
        <StepperPrevious className={controlClass}>Back</StepperPrevious>
        <StepperNext
          className={controlClass + " group"}
          onBeforeNext={stage === "preferences" ? check : undefined}
        >
          <span className="group-data-[pending]:hidden">Continue</span>
          <span className="hidden group-data-[pending]:inline">Checking…</span>
        </StepperNext>
      </div>
    </Stepper>
  );
}

export function StepperHomeDemo({ check = checkPreferences }: { check?: () => Promise<boolean> }) {
  const [revision, setRevision] = React.useState(0);
  const [inspect, setInspect] = React.useState(true);
  const [presentation, setPresentation] = React.useState<Presentation>("steps");
  const presentationName = React.useId();
  return (
    <section aria-label="Interactive demo" data-inspecting={inspect ? "true" : "false"} className="stepper-specimen min-w-0 rounded-sm border border-[var(--stepper-brand)]/45 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--stepper-brand)]/25 px-4 py-2 sm:px-6">
        <button type="button" aria-pressed={inspect} onClick={() => setInspect(value => !value)} className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[var(--stepper-brand)] focus-visible:outline-2 focus-visible:outline-offset-2"><ScanLine aria-hidden="true" className="size-4" />Inspect</button>
        <button type="button" onClick={() => setRevision(value => value + 1)} className="min-h-9 text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4">
          Reset
        </button>
      </div>
      <div className="stepper-specimen-canvas mx-auto grid w-full max-w-[42rem] gap-4 px-5 py-5 sm:px-10 sm:py-8">
        <DemoFlow key={revision} check={check} presentation={presentation} inspect={inspect} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--stepper-brand)]/25 px-4 py-2 sm:px-6">
        <fieldset className="flex flex-wrap items-center gap-1.5">
          <legend className="sr-only">Progress presentation</legend>
          {presentations.map(option => (
            <label key={option.value} className="relative cursor-pointer">
              <input type="radio" name={presentationName} value={option.value} checked={presentation === option.value} onChange={() => setPresentation(option.value)} className="peer sr-only" />
              <span className="flex min-h-11 items-center rounded-full border border-transparent px-3 text-xs font-medium text-muted-foreground peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">{option.label}</span>
            </label>
          ))}
        </fieldset>
        <p className="text-xs leading-5 text-muted-foreground">Same state. Different interface.</p>
      </div>
    </section>
  );
}
