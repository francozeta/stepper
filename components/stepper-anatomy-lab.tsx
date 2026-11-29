"use client";

import * as React from "react";
import { StepperProvider, StepperNext, StepperPrevious, useStepper, type StepperStepsValue } from "@/components/ui/stepper";

const steps = [{ value: "workspace" }, { value: "location" }, { value: "review" }] as const;
type Stage = StepperStepsValue<typeof steps>;
const labels: Record<Stage, string> = { workspace: "Workspace", location: "Location", review: "Review" };
const control = "min-h-11 rounded-md border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-40";
type Surface = "quiet" | "meter" | "outline";

function Flow({ surface }: { surface: Surface }) {
  const { value, currentIndex, totalSteps, canGoNext } = useStepper<Stage>();
  const [name, setName] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [error, setError] = React.useState(false);
  const [complete, setComplete] = React.useState(false);
  const id = React.useId();
  const heading = React.useRef<HTMLHeadingElement>(null);
  const previous = React.useRef({ value, complete });
  React.useEffect(() => {
    if (previous.current.value !== value || previous.current.complete !== complete) {
      heading.current?.focus();
      previous.current = { value, complete };
    }
  }, [value, complete]);
  const valid = () => {
    const allowed = value === "workspace" ? name.trim().length > 0 : value === "location" ? location.trim().length > 0 : true;
    setError(!allowed);
    return allowed;
  };

  return (
    <div className="grid gap-5">
      {surface === "quiet" && <p className="text-xs text-muted-foreground" data-representation="quiet">Setup / {value && labels[value]}</p>}
      {surface === "meter" && <div className="grid gap-2" data-representation="meter">
        <div className="flex justify-between text-xs text-muted-foreground"><span>Workspace setup</span><span>{currentIndex + 1} of {totalSteps}</span></div>
        <progress aria-label="Current stage" value={currentIndex + 1} max={totalSteps} className="h-1 w-full accent-foreground" />
      </div>}
      {surface === "outline" && <ol aria-label="Setup stages" data-representation="outline" className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
        {steps.map((stage, index) => <li key={stage.value} aria-current={stage.value === value ? "step" : undefined} className={stage.value === value ? "font-medium text-foreground underline decoration-1 underline-offset-4" : "text-muted-foreground"}>
          {index < currentIndex ? "✓ " : ""}{labels[stage.value]}
        </li>)}
      </ol>}
      <div className="grid min-h-36 content-start gap-3">
        <h3 ref={heading} tabIndex={-1} className="text-lg font-medium tracking-tight">{complete ? "Workspace ready" : value === "workspace" ? "Name your workspace" : value === "location" ? "Where do you operate?" : "Review your setup"}</h3>
        {!complete && value === "workspace" && <div className="grid gap-1">
          <label htmlFor={id + "-name"} className="text-sm">Workspace name</label>
          <input id={id + "-name"} required value={name} onChange={event => { setName(event.target.value); setError(false); }} aria-invalid={error || undefined} aria-describedby={error ? id + "-error" : undefined} className="min-h-11 rounded-md border bg-background px-3 text-base" />
        </div>}
        {!complete && value === "location" && <div className="grid gap-1">
          <label htmlFor={id + "-location"} className="text-sm">Location</label>
          <input id={id + "-location"} required value={location} onChange={event => { setLocation(event.target.value); setError(false); }} aria-invalid={error || undefined} aria-describedby={error ? id + "-error" : undefined} className="min-h-11 rounded-md border bg-background px-3 text-base" />
        </div>}
        {!complete && value === "review" && <dl className="grid gap-1 text-sm"><dt className="text-muted-foreground">Workspace</dt><dd>{name}</dd><dt className="text-muted-foreground">Location</dt><dd>{location}</dd></dl>}
        {error && <p id={id + "-error"} role="alert" className="text-xs text-destructive">Enter a value before continuing.</p>}
        {complete && <p role="status" className="text-sm text-muted-foreground">Setup confirmed locally.</p>}
      </div>
      {!complete && <div className="flex items-center justify-between gap-2">
        <StepperPrevious render={<button className={control} />} onClick={() => setError(false)}>Back</StepperPrevious>
        {canGoNext ? <StepperNext render={<button className={control + " bg-foreground text-background"} />} onBeforeNext={valid}>Continue</StepperNext> : <button type="button" className={control + " bg-foreground text-background"} onClick={() => setComplete(true)}>Confirm</button>}
      </div>}
    </div>
  );
}

export function StepperAnatomyLab() {
  const surfaces = [
    { key: "quiet", title: "No rail", description: "The interface only shows the information needed for the current task." },
    { key: "meter", title: "Progress as information", description: "A native progress element represents position without navigation chrome." },
    { key: "outline", title: "Outline", description: "A semantic checklist describes position without numbered buttons." },
  ] as const;
  return (
    <main className="mx-auto grid w-full max-w-3xl gap-10 px-5 py-12">
      <header className="grid gap-3"><p className="text-xs text-muted-foreground">Stepper / Research / 008</p><h1 className="text-3xl font-medium tracking-tight">Progress is not a shape.</h1><p className="max-w-prose text-sm leading-relaxed text-muted-foreground">Three independent interfaces, one navigation contract. Each example owns its form, visual language and confirmation. No hidden numbered list.</p></header>
      {surfaces.map(surface => <section key={surface.key} aria-label={surface.title} className="grid gap-5 border-t pt-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="grid content-start gap-2"><h2 className="text-lg font-medium">{surface.title}</h2><p className="text-sm leading-relaxed text-muted-foreground">{surface.description}</p></div>
        <StepperProvider steps={steps} defaultValue="workspace"><Flow surface={surface.key} /></StepperProvider>
      </section>)}
      <p className="border-t pt-5 text-xs leading-relaxed text-muted-foreground">Experimental provider, not a released API. The classic Stepper still owns its default rail and connector motion. Applications remain responsible for accessible names, focus policy, validation and data.</p>
    </main>
  );
}
