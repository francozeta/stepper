"use client";

import * as React from "react";
import {
  Stepper,
  StepperContent,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPrevious,
  StepperTrigger,
  StepperIndicator,
  StepperLabel,
  type StepperStepsValue,
} from "@/components/ui/stepper";

const steps = [
  { value: "details" },
  { value: "preferences" },
  { value: "review" },
] as const;
type Stage = StepperStepsValue<typeof steps>;
const labels: Record<Stage, string> = { details: "Details", preferences: "Preferences", review: "Review" };
const controlClass = "flow-control";
type Presentation = "steps" | "meter" | "outline";
const presentations = [{ value: "steps", label: "Steps" }, { value: "meter", label: "Meter" }, { value: "outline", label: "Outline" }] as const;
const panelClass = "flow-panel grid content-start gap-3 border-0 bg-transparent p-0 shadow-none";

// This demo simulates an application-owned check, not a real backend.
function checkPreferences() {
  return new Promise<boolean>(resolve => window.setTimeout(() => resolve(true), 1000));
}

function DemoFlow({ check, presentation }: { check: () => Promise<boolean>; presentation: Presentation }) {
  const [stage, setStage] = React.useState<Stage>("details");
  const [name, setName] = React.useState("Studio");
  const [workspaceType, setWorkspaceType] = React.useState("Personal");
  const [updates, setUpdates] = React.useState(true);
  const [created, setCreated] = React.useState(false);
  const [issue, setIssue] = React.useState("");
  const heading = React.useRef<HTMLHeadingElement>(null);
  const previousStage = React.useRef(stage);
  const id = React.useId();
  const index = steps.findIndex(step => step.value === stage);

  React.useEffect(() => {
    if (previousStage.current !== stage) {
      heading.current?.focus({ preventScroll: true });
      previousStage.current = stage;
    }
  }, [stage]);

  function navigate(next: Stage) {
    setIssue("");
    setCreated(false);
    setStage(next);
  }

  function guard() {
    if (stage === "details" && !name.trim()) {
      setIssue("Enter a workspace name.");
      return false;
    }
    return stage === "preferences" ? check() : true;
  }

  return (
    <Stepper steps={steps} value={stage} onValueChange={navigate} className="flow-steps gap-5">
      <div className="grid min-h-20 content-center">
        {presentation === "steps" && (
          <StepperList aria-label="Workspace progress">
            {steps.map(step => (
              <StepperItem key={step.value} value={step.value} completed={steps.findIndex(item => item.value === step.value) < index} defaultTrigger={false}>
                <StepperTrigger disabled={steps.findIndex(item => item.value === step.value) > index}>
                  <StepperIndicator />
                  <StepperLabel>{labels[step.value]}</StepperLabel>
                </StepperTrigger>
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
            <div role="progressbar" aria-label="Current stage" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={index + 1} className="grid grid-cols-3 gap-1">
              {steps.map((step, position) => (
                <span key={step.value} aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full origin-left rounded-full bg-foreground transition-transform duration-200 motion-reduce:transition-none" style={{ transform: `scaleX(${position <= index ? 1 : 0})` }} />
                </span>
              ))}
            </div>
          </div>
        )}
        {presentation === "outline" && (
          <ol aria-label="Setup stages" className="grid gap-2 text-xs">
            {steps.map((step, position) => (
              <li key={step.value} aria-current={step.value === stage ? "step" : undefined} className="flex items-center gap-2">
                <span aria-hidden="true" className={`grid size-4 shrink-0 place-items-center rounded-full border ${position < index ? "border-foreground bg-foreground text-background" : position === index ? "border-foreground" : "border-border"}`}>{position < index ? "✓" : position === index ? <span className="size-1.5 rounded-full bg-foreground" /> : null}</span>
                <span className={position === index ? "font-medium text-foreground" : "text-muted-foreground"}>{labels[step.value]}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="border-t border-border pt-5">
        <StepperContent value="details" aria-label="Workspace details" className={panelClass}>
          <h2 ref={heading} tabIndex={-1} className="text-base font-medium tracking-tight">Name your workspace</h2>
          <label htmlFor={id + "-name"} className="text-sm text-muted-foreground">Workspace name</label>
          <input id={id + "-name"} value={name} aria-invalid={Boolean(issue)} aria-describedby={issue ? id + "-issue" : undefined} onChange={event => { setName(event.target.value); setIssue(""); }} className="h-11 w-full rounded-md border border-border bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          {issue && <p id={id + "-issue"} role="alert" className="flow-error">{issue}</p>}
          <label htmlFor={id + "-type"} className="text-sm text-muted-foreground">Workspace type</label>
          <select id={id + "-type"} value={workspaceType} onChange={event => setWorkspaceType(event.target.value)} className="h-11 w-full rounded-md border border-border bg-background px-3 text-base">
            <option>Personal</option>
            <option>Team</option>
          </select>
        </StepperContent>
        <StepperContent value="preferences" aria-label="Workspace preferences" className={panelClass}>
          <h2 ref={heading} tabIndex={-1} className="text-base font-medium tracking-tight">Make it yours</h2>
          <label className="flex min-h-11 items-center justify-between gap-4 rounded-md border border-border px-3">
            <span className="text-sm">Receive workspace updates</span>
            <input type="checkbox" checked={updates} onChange={event => setUpdates(event.target.checked)} className="size-4 shrink-0 accent-foreground" />
          </label>
          <p className="text-xs leading-5 text-muted-foreground">Continue runs a simulated check. You can go back while it runs.</p>
        </StepperContent>
        <StepperContent value="review" aria-label="Workspace review" className={panelClass}>
          <h2 ref={heading} tabIndex={-1} className="text-base font-medium tracking-tight">Review your setup</h2>
          <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Workspace</dt><dd className="max-w-44 break-all text-right">{name.trim() || "Untitled"}</dd>
            <dt className="text-muted-foreground">Type</dt><dd>{workspaceType}</dd>
            <dt className="text-muted-foreground">Updates</dt><dd>{updates ? "On" : "Off"}</dd>
          </dl>
          <p className="text-xs text-muted-foreground" role="status">{created ? "Workspace created in this demo." : "Local demo. Nothing is submitted."}</p>
        </StepperContent>
      </div>
      <div className="flex items-center justify-between gap-3">
        <StepperPrevious className={controlClass}>Back</StepperPrevious>
        {stage === "review" ? <button type="button" className={controlClass + " flow-primary"} disabled={created} onClick={() => setCreated(true)}>{created ? "Created" : "Create workspace"}</button> : <StepperNext
          className={controlClass + " group"}
          onBeforeNext={guard}
        >
          <span className="group-data-[pending]:hidden">Continue</span>
          <span className="hidden group-data-[pending]:inline">Checking…</span>
        </StepperNext>}
      </div>
    </Stepper>
  );
}

export function StepperHomeDemo({ check = checkPreferences }: { check?: () => Promise<boolean> }) {
  const [revision, setRevision] = React.useState(0);
  const [presentation, setPresentation] = React.useState<Presentation>("steps");
  const presentationName = React.useId();
  return (
    <section aria-label="Interactive demo" className="flow-demo min-w-0 overflow-hidden rounded-md border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2 sm:px-5">
        <p className="text-xs font-medium text-muted-foreground">Workspace setup</p>
        <button type="button" onClick={() => setRevision(value => value + 1)} className="flow-reset min-h-9 text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4">
          Reset
        </button>
      </div>
      <div className="flow-body grid gap-4 px-4 py-5 sm:px-6 sm:py-6">
        <DemoFlow key={revision} check={check} presentation={presentation} />
      </div>
      <div className="flow-options grid gap-2 border-t border-border bg-muted/20 px-4 py-3 sm:px-5">
        <fieldset className="flex flex-wrap items-center gap-1.5">
          <legend className="sr-only">Progress presentation</legend>
          {presentations.map(option => (
            <label key={option.value} className="relative cursor-pointer">
              <input type="radio" name={presentationName} value={option.value} checked={presentation === option.value} onChange={() => setPresentation(option.value)} className="peer sr-only" />
              <span className="flex min-h-9 items-center rounded-full border border-transparent px-3 text-xs font-medium text-muted-foreground peer-checked:border-border peer-checked:bg-background peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">{option.label}</span>
            </label>
          ))}
        </fieldset>
        <p className="text-xs leading-5 text-muted-foreground">Change the progress UI without restarting the flow.</p>
      </div>
    </section>
  );
}
