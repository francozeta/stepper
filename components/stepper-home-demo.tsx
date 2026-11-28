"use client";

import * as React from "react";
import {
  Stepper,
  StepperContent,
  StepperItem,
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
const controlClass = "h-10 rounded-md";
const panelClass = "grid min-h-40 content-start gap-3 border-0 bg-transparent p-0 shadow-none";

// This demo simulates an application-owned check, not a real backend.
function checkPreferences() {
  return new Promise<boolean>(resolve => window.setTimeout(() => resolve(true), 1000));
}

function DemoFlow({ check }: { check: () => Promise<boolean> }) {
  const [stage, setStage] = React.useState<Stage>("details");
  const [name, setName] = React.useState("Studio");
  const [updates, setUpdates] = React.useState(true);
  const id = React.useId();

  return (
    <Stepper steps={steps} value={stage} onValueChange={setStage} className="gap-5">
      <StepperList>
        {steps.map((step, index) => (
          <StepperItem key={step.value} value={step.value} completed={index < steps.findIndex(item => item.value === stage)}>
            {labels[step.value]}
          </StepperItem>
        ))}
      </StepperList>
      <div className="border-t border-border pt-5">
        <StepperContent value="details" className={panelClass}>
          <h2 className="text-base font-medium tracking-tight">Name your workspace</h2>
          <label htmlFor={id + "-name"} className="text-sm text-muted-foreground">Workspace name</label>
          <input id={id + "-name"} value={name} onChange={event => setName(event.target.value)} className="h-11 w-full rounded-md border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </StepperContent>
        <StepperContent value="preferences" className={panelClass}>
          <h2 className="text-base font-medium tracking-tight">Make it yours</h2>
          <label className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-border px-3">
            <span className="text-sm">Receive workspace updates</span>
            <input type="checkbox" checked={updates} onChange={event => setUpdates(event.target.checked)} className="size-4 shrink-0 accent-foreground" />
          </label>
          <p className="text-xs leading-5 text-muted-foreground">Continue simulates a remote check. Back stays available.</p>
        </StepperContent>
        <StepperContent value="review" className={panelClass}>
          <h2 className="text-base font-medium tracking-tight">Review your setup</h2>
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Workspace</dt><dd className="max-w-44 break-all text-right">{name.trim() || "Untitled"}</dd>
            <dt className="text-muted-foreground">Updates</dt><dd>{updates ? "On" : "Off"}</dd>
          </dl>
          <p className="text-xs text-muted-foreground">Local demo. Nothing is submitted.</p>
        </StepperContent>
      </div>
      <div className="flex items-center justify-between gap-3">
        <StepperPrevious className={controlClass}>Back</StepperPrevious>
        <StepperNext
          className={controlClass + " group"}
          aria-label="Continue"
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
  return (
    <section aria-label="Interactive demo" className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">Workspace setup</p>
        <button type="button" onClick={() => setRevision(value => value + 1)} className="min-h-9 text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4">
          Reset
        </button>
      </div>
      <DemoFlow key={revision} check={check} />
    </section>
  );
}
