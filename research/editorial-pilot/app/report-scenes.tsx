'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { StepperContent, StepperNext, StepperProvider, useStepper } from '@francozeta/stepper';

const issue = {
  title: 'Metrics double after a refresh',
  impact: 'Affects dashboards after changing the date range.',
};
const editSteps = [{ value: 'impact' }, { value: 'review' }] as const;
const checkSteps = [{ value: 'check' }, { value: 'verified' }, { value: 'draft' }] as const;
const agentSteps = [{ value: 'source' }, { value: 'draft' }, { value: 'review' }, { value: 'sent' }] as const;

function Glyph({ kind }: { kind: 'issue' | 'check' | 'agent' }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'issue' ? <><rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 10h6M9 14h4"/></> :
     kind === 'check' ? <path d="M3 12h4l3-6 4 12 3-6h4"/> :
     <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4"/>}
  </svg>;
}

function Frame({ kind, mode, children, reset }: { kind: 'issue' | 'check' | 'agent'; mode: string; children: ReactNode; reset: () => void }) {
  return <div className="report-frame">
    <div className="report-chrome">
      <span className="report-identity"><span className="report-icon"><Glyph kind={kind}/></span><span>Issues <span aria-hidden="true">/</span> <b>MET-024</b></span></span>
      <span className="report-mode">{mode}</span>
    </div>
    {children}
    <div className="report-replay"><button type="button" className="report-link" onClick={reset}>Reset demo</button></div>
  </div>;
}

function Panel({ value, title, children }: { value: string; title: string; children: ReactNode }) {
  const headingId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const attached = useRef(false);
  const { value: active } = useStepper();
  useEffect(() => {
    if (!attached.current) { attached.current = true; return; }
    if (active === value) heading.current?.focus({ preventScroll: true });
  }, [active, value]);
  return <StepperContent value={value} keepMounted className="report-panel" aria-labelledby={headingId}>
    <h3 id={headingId} tabIndex={-1} ref={heading}>{title}</h3>
    {children}
  </StepperContent>;
}

function Status({ state = 'neutral', children }: { state?: 'neutral' | 'running' | 'done'; children: ReactNode }) {
  return <div className="report-status" data-state={state} role="status"><span className="report-dot" aria-hidden="true"/><span>{children}</span></div>;
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="report-field">{label}<textarea rows={2} value={value} onChange={event => onChange(event.target.value)} /></label>;
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="report-actions">{children}</div>;
}

function EditFlow() {
  const { setValue } = useStepper<'impact' | 'review'>();
  const [impact, setImpact] = useState(issue.impact);
  const [updated, setUpdated] = useState(false);
  return <>
    <Panel value="review" title={issue.title}>
      <dl className="report-metadata">
        <div><dt>Source</dt><dd>Dashboard replay</dd></div>
        <div><dt>Impact</dt><dd>{impact}</dd></div>
      </dl>
      <Actions><button type="button" className="button quiet" onClick={() => setValue('impact')}>Edit impact</button></Actions>
      <Status state={updated ? 'done' : 'neutral'}>{updated ? 'Impact updated. The rest of the report stayed put.' : 'Draft report'}</Status>
    </Panel>
    <Panel value="impact" title="Edit impact">
      <Field label="Who is affected?" value={impact} onChange={setImpact} />
      <Actions><button type="button" className="button light" onClick={() => { setUpdated(true); setValue('review'); }}>Back to report</button></Actions>
    </Panel>
  </>;
}

function CheckFlow() {
  const { setValue } = useStepper<'check' | 'draft' | 'verified'>();
  const [phase, setPhase] = useState<'ready' | 'waiting' | 'returned' | 'ignored'>('ready');
  const [impact, setImpact] = useState(issue.impact);
  const finish = useRef<((passed: boolean) => void) | null>(null);
  const delay = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (delay.current) clearTimeout(delay.current);
    finish.current?.(false);
  }, []);
  function startCheck() {
    setPhase('waiting');
    return new Promise<boolean>(resolve => { finish.current = resolve; });
  }
  function returnToDraft() {
    setValue('draft');
    setPhase('returned');
    delay.current = setTimeout(() => {
      finish.current?.(true);
      finish.current = null;
      setPhase('ignored');
    }, 850);
  }
  return <>
    <Panel value="check" title="Check this report">
      <p className="report-text">{issue.title}</p>
      <Status state={phase === 'waiting' ? 'running' : 'neutral'}>
        {phase === 'waiting' ? 'Checking the replay… You can keep editing.' : 'The replay is attached. The check hasn’t run yet.'}
      </Status>
      <Actions>
        {phase === 'waiting' && <button type="button" className="button light" onClick={returnToDraft}>Back to draft</button>}
        <StepperNext className={phase === 'waiting' ? 'button quiet report-check' : 'button light report-check'} onBeforeNext={startCheck}>
          {phase === 'waiting' ? 'Checking' : 'Start check'}
        </StepperNext>
      </Actions>
    </Panel>
    <Panel value="verified" title="Check complete">
      <Status state="done">The result was applied.</Status>
    </Panel>
    <Panel value="draft" title="Back in your draft">
      <Field label="Impact" value={impact} onChange={setImpact}/>
      <Status state={phase === 'ignored' ? 'done' : 'neutral'}>
        {phase === 'ignored' ? 'Late result ignored. You’re still editing.' : 'Draft kept. The check is still finishing.'}
      </Status>
    </Panel>
  </>;
}

function ReplayGraphic() {
  return <div className="report-evidence">
    <svg viewBox="0 0 180 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M0 12h180M0 24h180M0 36h180M36 0v48m36-48v48m36-48v48m36-48v48" stroke="var(--border)"/>
      <path d="m0 37 20-2 20 1 23-5 24-2 15-2 19-14 24 3 17-7 18 2" stroke="var(--focus)" vectorEffect="non-scaling-stroke" strokeWidth="1.5"/>
      <path d="m0 42 22-2 18 1 23-3 24-1 20-1 15-3 25 1 17-5 16-2" stroke="var(--secondary)" vectorEffect="non-scaling-stroke"/>
    </svg>
    <p><b>Dashboard replay</b><span>Spike after a date range change</span></p>
  </div>;
}

function AgentFlow() {
  const { setValue } = useStepper<'source' | 'draft' | 'review' | 'sent'>();
  const [impact, setImpact] = useState('');
  const [edited, setEdited] = useState(false);
  function prepare() {
    setImpact(issue.impact);
    setValue('review');
  }
  return <>
    <Panel value="source" title="Turn a replay into a report">
      <ReplayGraphic />
      <Actions><button type="button" className="button light" onClick={prepare}>Draft with agent</button></Actions>
      <Status>Simulated agent. Nothing leaves this demo.</Status>
    </Panel>
    <Panel value="review" title={issue.title}>
      <dl className="report-metadata">
        <div><dt>Source</dt><dd>Dashboard replay</dd></div>
        <div><dt>Impact</dt><dd>{impact}</dd></div>
      </dl>
      <Status state="done">{edited ? 'Edited by you. Not submitted.' : 'Agent draft ready. You’re in control.'}</Status>
      <Actions>
        <button type="button" className="button quiet" onClick={() => setValue('draft')}>Edit draft</button>
        <button type="button" className="button light" onClick={() => setValue('sent')}>Submit report</button>
      </Actions>
    </Panel>
    <Panel value="draft" title="Take over the draft">
      <Field label="Impact" value={impact} onChange={value => { setImpact(value); setEdited(true); }}/>
      <Actions><button type="button" className="button light" onClick={() => setValue('review')}>Review changes</button></Actions>
    </Panel>
    <Panel value="sent" title="Report submitted">
      <Status state="done">Simulated submission. No report was sent.</Status>
    </Panel>
  </>;
}

export function ReportScene({ scene }: { scene: 'edit' | 'check' | 'agent' }) {
  const [run, setRun] = useState(0);
  const reset = () => setRun(previous => previous + 1);
  if (scene === 'edit') return <Frame kind="issue" mode="Draft report" reset={reset}>
    <StepperProvider key={run} steps={editSteps} defaultValue="review"><EditFlow /></StepperProvider>
  </Frame>;
  if (scene === 'check') return <Frame kind="check" mode="Replay check" reset={reset}>
    <StepperProvider key={run} steps={checkSteps} defaultValue="check"><CheckFlow /></StepperProvider>
  </Frame>;
  return <Frame kind="agent" mode="Agent handoff" reset={reset}>
    <StepperProvider key={run} steps={agentSteps} defaultValue="source"><AgentFlow /></StepperProvider>
  </Frame>;
}
