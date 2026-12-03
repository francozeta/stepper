'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { StepperContent, StepperNext, StepperProvider, useStepper } from '@/components/ui/stepper';

const steps = [{ value: 'review' }, { value: 'edit' }, { value: 'checked' }, { value: 'applied' }] as const;
type State = typeof steps[number]['value'];
const original = 'transition: all 300ms ease;';
const proposed = 'transition: opacity 150ms ease;';
type LogEntry = { id: number; level: 'info' | 'ok' | 'warn' | 'error'; message: string };
const logLabels = { info: 'info', ok: 'pass', warn: 'skip', error: 'fail' } as const;

function CheckConsole({ entries, invalid, errorId }: { entries: LogEntry[]; invalid: boolean; errorId: string }) {
  return <section className="review-console" aria-label="Local check console">
    <div className="review-console-head"><span>Console</span><span>local · simulated</span></div>
    <div className="review-console-log" role="log" aria-live="polite" aria-relevant="additions" aria-atomic="false">
      {entries.length === 0 ? <div className="review-log-line" data-level="info"><span>info</span><code>Ready to check.</code></div> :
        entries.map(entry => <div key={entry.id} className="review-log-line" data-level={entry.level}><span>{logLabels[entry.level]}</span><code>{entry.message}</code></div>)}
    </div>
    {invalid && <div id={errorId} className="review-console-error" role="alert"><p>Use a specific property, duration, and easing.</p><code>{proposed}</code></div>}
  </section>;
}
type CheckState = 'idle' | 'running' | 'passed' | 'stale' | 'invalid';
const declarationPattern = /^transition:\s*(opacity|color|transform|background-color)\s+(\d+(?:\.\d+)?)(ms|s)\s+ease;$/i;

function Icon({ name }: { name: 'file' | 'check' }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'file' ? <><path d="M6 3h8l4 4v14H6zM14 3v5h5"/><path d="m10 12-2 2 2 2m4-4 2 2-2 2"/></> : <path d="m5 12 4 4 10-10"/>}
  </svg>;
}

function Panel({ name, title, children }: { name: State; title: string; children: ReactNode }) {
  const id = useId();
  const ref = useRef<HTMLHeadingElement>(null);
  const { value } = useStepper<State>();
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current !== value && value === name && name !== 'edit') ref.current?.focus({ preventScroll: true });
    previous.current = value;
  }, [name, value]);
  return <StepperContent value={name} keepMounted aria-labelledby={id} className="review-panel">
    <h3 id={id} ref={ref} tabIndex={-1} className="review-sr">{title}</h3>
    {children}
  </StepperContent>;
}

function Diff({ suggestion, editing, busy, errorId, onChange }: { suggestion: string; editing: boolean; busy: boolean; errorId?: string; onChange: (value: string) => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing) input.current?.focus({ preventScroll: true });
  }, [editing]);
  return <div className="review-diff" role="group" aria-label="Proposed code change" data-editing={editing}>
    <div className="review-code-row"><span aria-hidden="true">12</span><code>{'.button {'}</code></div>
    <div className="review-code-row removed"><span aria-hidden="true">−</span><code>{original}</code></div>
    <div className="review-code-row added"><span aria-hidden="true">+</span>{editing
      ? <textarea ref={input} aria-label="Suggested declaration" aria-invalid={errorId ? true : undefined} aria-describedby={errorId} rows={2} value={suggestion} onChange={e=>onChange(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" disabled={busy}/>
      : <code>{suggestion}</code>}</div>
    <div className="review-code-row"><span aria-hidden="true">14</span><code>{'}'}</code></div>
  </div>;
}

function ReviewFlow() {
  const { value, setValue } = useStepper<State>();
  const [suggestion, setSuggestion] = useState(proposed);
  const [status, setStatus] = useState<CheckState>('idle');
  const [checked, setChecked] = useState('');
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const logId = useRef(0);
  const errorId = useId();
  function log(level: LogEntry['level'], message: string) {
    const id = ++logId.current;
    setEntries(previous => [...previous, { id, level, message }].slice(-3));
  }
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resolve = useRef<((result: boolean) => void) | null>(null);
  const generation = useRef(0);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    resolve.current?.(false);
  }, []);

  function invalidate() {
    generation.current += 1;
    setChecked('');
    setStatus('idle');
  }
  function change(value: string) {
    setSuggestion(value);
    invalidate();
  }
  function runCheck() {
    if (timer.current) clearTimeout(timer.current);
    resolve.current?.(false);
    const snapshot = suggestion.trim();
    const run = ++generation.current;
    setStatus('running');
    log('info', 'Checking declaration…');
    return new Promise<boolean>(done => {
      resolve.current = done;
      timer.current = setTimeout(() => {
        resolve.current = null;
        timer.current = null;
        if (generation.current !== run) { done(true); return; }
        // Deliberately constrained local check, not an execution environment.
        const valid = declarationPattern.test(snapshot);
        if (valid) { setChecked(snapshot); setStatus('passed'); log('ok', 'Declaration passed.'); }
        else { setStatus('invalid'); log('error', 'Invalid declaration.'); }
        done(valid);
      }, 2100);
    });
  }
  function interrupt() {
    generation.current += 1;
    setStatus('stale');
    log('warn', 'Check superseded. Your suggestion is unchanged.');
    // A newer Stepper navigation invalidates the pending guard.
    setValue('review');
  }
  function edit() {
    if (status === 'passed') invalidate();
    setValue('edit');
  }
  const validCheck = checked === suggestion.trim() && status === 'passed';

  function apply() {
    if (!validCheck) return;
    log('ok', 'Applied to preview only.');
    setValue('applied');
  }

  return <div className="review-frame">
    <header className="review-chrome"><span><Icon name="file"/><b>button.css</b></span></header>
    <div className="review-body">
    <Diff suggestion={suggestion} editing={value === 'edit'} busy={status === 'running'} errorId={status === 'invalid' ? errorId : undefined} onChange={change}/>
    <Panel name="review" title="Review suggestion">
      <div className="review-actions"><button type="button" className="button light" onClick={edit}>Edit suggestion</button></div>
    </Panel>
    <Panel name="edit" title="Edit suggestion">
      <div className="review-actions">
        <button type="button" className="review-link" onClick={status === 'running' ? interrupt : () => setValue('review')}>
          {status === 'running' ? 'Interrupt check' : 'Back to review'}
        </button>
        <StepperNext render={<button />} className="button light review-check" disabled={!suggestion.trim()} onBeforeNext={runCheck}>
          {status === 'running' ? 'Checking…' : 'Run check'}
        </StepperNext>
      </div>
    </Panel>
    <Panel name="checked" title="Suggestion checked">
      <div className="review-actions"><button type="button" className="review-link" onClick={edit}>Edit again</button><button type="button" className="button light" disabled={!validCheck} onClick={apply}>Apply suggestion</button></div>
    </Panel>
    <Panel name="applied" title="Suggestion applied">
      <div className="review-actions"><button type="button" className="review-link" onClick={edit}>Edit again</button></div>
    </Panel>
    </div>
    <CheckConsole entries={entries} invalid={status === 'invalid' && value === 'edit'} errorId={errorId}/>
  </div>;
}

export function CodeReview() {
  return <StepperProvider steps={steps} defaultValue="review"><ReviewFlow/></StepperProvider>;
}
