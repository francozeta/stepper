'use client';

import { useEffect, useId, useRef, useState, type ReactNode, type CSSProperties } from 'react';
import { StepperContent, StepperNext, StepperProvider, useStepper } from '@/components/ui/stepper';

const steps = [{ value: 'review' }, { value: 'edit' }, { value: 'checked' }, { value: 'applied' }] as const;
type State = typeof steps[number]['value'];
const original = 'transition: all 300ms ease;';
const proposed = 'transition: opacity 150ms ease;';
type CheckState = 'idle' | 'running' | 'passed' | 'stale' | 'invalid';
const declarationPattern = /^transition:\s*(opacity|color|transform|background-color)\s+(\d+(?:\.\d+)?)(ms|s)\s+ease;$/i;

// The specimen illustrates the actual validated declaration; it is not a navigation control.
function ButtonPreview({ declaration, revision }: { declaration: string; revision: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const match = declaration.match(declarationPattern);
  const property = match?.[1].toLowerCase() ?? 'opacity';
  const duration = match ? Number(match[2]) * (match[3].toLowerCase() === 's' ? 1000 : 1) : 150;
  useEffect(() => {
    const node = ref.current;
    if (!node || !Number.isFinite(duration) || duration > 1000) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let start: number | undefined;
    let end: number | undefined;
    let observer: IntersectionObserver | undefined;
    function stop() {
      window.clearTimeout(start);
      window.clearTimeout(end);
      node?.removeAttribute('data-active');
    }
    function play() {
      if (!node || motion.matches) return;
      start = window.setTimeout(() => {
        node.setAttribute('data-active', '');
        end = window.setTimeout(() => node.removeAttribute('data-active'), duration + 400);
      }, 250);
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer?.disconnect();
        play();
      }, { threshold: 0.5 });
      observer.observe(node);
    } else { play(); }
    motion.addEventListener('change', stop);
    return () => { observer?.disconnect(); motion.removeEventListener('change', stop); stop(); };
  }, [property, duration, revision]);
  const style: CSSProperties = { transitionProperty: property, transitionDuration: duration + 'ms', transitionTimingFunction: 'ease' };
  return <span ref={ref} className="review-motion" role="img" aria-label={'Button transition preview: ' + property} data-property={property} style={style}>Button</span>;
}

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
  const [preview, setPreview] = useState(proposed);
  const [previewRevision, setPreviewRevision] = useState(0);
  const errorId = useId();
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
    return new Promise<boolean>(done => {
      resolve.current = done;
      timer.current = setTimeout(() => {
        resolve.current = null;
        timer.current = null;
        if (generation.current !== run) { done(true); return; }
        // Deliberately constrained local check, not an execution environment.
        const valid = declarationPattern.test(snapshot);
        if (valid) { setChecked(snapshot); setStatus('passed'); } else setStatus('invalid');
        done(valid);
      }, 2100);
    });
  }
  function interrupt() {
    generation.current += 1;
    setStatus('stale');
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
    setPreview(checked);
    setPreviewRevision(n => n + 1);
    setValue('applied');
  }

  return <>
    <header className="review-chrome"><span><Icon name="file"/><b>button.css</b></span><ButtonPreview declaration={preview} revision={previewRevision}/></header>
    <div className="review-body">
    <Diff suggestion={suggestion} editing={value === 'edit'} busy={status === 'running'} errorId={status === 'invalid' ? errorId : undefined} onChange={change}/>
    <Panel name="review" title="Review suggestion">
      <div className="review-actions"><button type="button" className="button light" onClick={edit}>Edit suggestion</button></div>
      {status === 'stale' && <p className="review-status" role="status"><i aria-hidden="true"/> Check superseded. Your suggestion is unchanged.</p>}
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
      {status === 'running' ? (
        <p className="review-status" role="status"><i aria-hidden="true" /> Checking declaration…</p>
      ) : status === 'invalid' ? (
        <div className="review-validation" role="alert">
          <i aria-hidden="true" />
          <div className="review-validation-copy" id={errorId}>
            <p>Use a specific property, duration, and easing. For example:</p>
            <pre className="review-validation-example"><code>{proposed}</code></pre>
          </div>
        </div>
      ) : null}
    </Panel>
    <Panel name="checked" title="Suggestion checked">
      <div className="review-actions"><button type="button" className="review-link" onClick={edit}>Edit again</button><button type="button" className="button light" disabled={!validCheck} onClick={apply}>Apply suggestion</button></div>
      <p className="review-status" role="status"><Icon name="check"/> Declaration passed.</p>
    </Panel>
    <Panel name="applied" title="Suggestion applied">
      <div className="review-actions"><button type="button" className="review-link" onClick={edit}>Edit again</button></div>
      <p className="review-status" role="status"><Icon name="check"/> Applied to preview only.</p>
    </Panel>
    </div>
  </>;
}

export function CodeReview() {
  return <div className="review-frame">
    <StepperProvider steps={steps} defaultValue="review"><ReviewFlow/></StepperProvider>
  </div>;
}
