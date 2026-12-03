'use client';

import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { StepperContent, StepperNext, StepperProvider, useStepper } from '@/components/ui/stepper';

const steps = [{ value: 'review' }, { value: 'edit' }, { value: 'checked' }, { value: 'applied' }] as const;
type State = typeof steps[number]['value'];
const original = 'transition: all 300ms ease;';
const proposed = 'transition: opacity 150ms ease;';
type CheckState = 'idle' | 'running' | 'passed' | 'stale' | 'invalid';
const declarationPattern = /^transition:\s*(opacity|color|transform|background-color)\s+(\d+(?:\.\d+)?)(ms|s)\s+ease;$/i;

function Icon({ name }: { name: 'file' | 'check' }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'file' ? <><path d="M6 3h8l4 4v14H6zM14 3v5h5"/><path d="m10 12-2 2 2 2m4-4 2 2-2 2"/></> : <path d="m5 12 4 4 10-10"/>}
  </svg>;
}

function Panel({ name, title, children, autoRef }: { name: State; title: string; children: ReactNode; autoRef: RefObject<boolean> }) {
  const id = useId();
  const ref = useRef<HTMLHeadingElement>(null);
  const { value } = useStepper<State>();
  const previous = useRef(value);
  useEffect(() => {
    if (!autoRef.current && previous.current !== value && value === name && name !== 'edit') ref.current?.focus({ preventScroll: true });
    previous.current = value;
  }, [name, value, autoRef]);
  return <StepperContent value={name} keepMounted aria-labelledby={id} className="review-panel">
    <h3 id={id} ref={ref} tabIndex={-1} className="review-sr">{title}</h3>
    {children}
  </StepperContent>;
}

function Diff({ suggestion, editing, busy, errorId, onChange, autoRef }: { suggestion: string; editing: boolean; busy: boolean; errorId?: string; onChange: (value: string) => void; autoRef: RefObject<boolean> }) {
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (editing && !autoRef.current) input.current?.focus({ preventScroll: true });
  }, [editing, autoRef]);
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
  const frameRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef(false);
  const stopAutoRef = useRef<() => void>(() => {});
  const [autoplay, setAutoplay] = useState(false);

  // A single guided pass uses the same buttons and async guard as manual interaction.
  // Any real user interaction takes ownership; autoplay never focuses or scrolls.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let cancelled = false;
    let started = false;
    let visible = false;
    let timeout: number | undefined;
    let resolveDelay: ((value: boolean) => void) | undefined;
    let observer: IntersectionObserver | undefined;

    function cancel() {
      cancelled = true;
      window.clearTimeout(timeout);
      resolveDelay?.(false);
      resolveDelay = undefined;
      observer?.disconnect();
      autoRef.current = false;
    }
    function stop() {
      cancel();
      setAutoplay(false);
    }
    stopAutoRef.current = stop;
    function delay(ms: number) {
      return new Promise<boolean>(done => {
        if (cancelled) { done(false); return; }
        resolveDelay = done;
        timeout = window.setTimeout(() => { resolveDelay = undefined; done(!cancelled); }, ms);
      });
    }
    function click(action: string) {
      if (cancelled || !frame) return false;
      const button = frame.querySelector<HTMLButtonElement>('[data-guide="' + action + '"]');
      if (!button || button.disabled || button.closest('[hidden]')) { stop(); return false; }
      button.click();
      return true;
    }
    async function play() {
      if (started || cancelled || motion.matches || document.hidden) return;
      started = true;
      autoRef.current = true;
      setAutoplay(true);
      if (!await delay(700) || !click('edit')) return;
      if (!await delay(650)) return;
      setSuggestion('transition: opacity 180ms ease;');
      if (!await delay(650) || !click('check')) return;
      if (!await delay(850) || !click('interrupt')) return;
      if (!await delay(850) || !click('edit')) return;
      if (!await delay(600) || !click('check')) return;
      if (!await delay(2450) || !click('apply')) return;
      if (await delay(500)) stop();
    }
    function visibilityChanged() {
      if (document.hidden && started) stop();
      else if (visible && !document.hidden) void play();
    }
    function motionChanged() { if (motion.matches) stop(); }
    if (!motion.matches) {
      observer = new IntersectionObserver(entries => {
        visible = entries.some(entry => entry.isIntersecting);
        if (visible) void play();
        else if (started) stop();
      }, { threshold: 0.45 });
      observer.observe(frame);
      document.addEventListener('visibilitychange', visibilityChanged);
      motion.addEventListener('change', motionChanged);
    }
    return () => {
      cancel();
      document.removeEventListener('visibilitychange', visibilityChanged);
      motion.removeEventListener('change', motionChanged);
    };
  }, []);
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
    setValue('applied');
  }

  return <div ref={frameRef} className="review-frame" data-autoplay={autoplay || undefined} onPointerDownCapture={() => stopAutoRef.current()} onKeyDownCapture={() => stopAutoRef.current()} onFocusCapture={() => stopAutoRef.current()} onClickCapture={event => { if (event.nativeEvent.isTrusted) stopAutoRef.current(); }}>
    <header className="review-chrome"><span><Icon name="file"/><b>button.css</b></span></header>
    <div className="review-body">
    <Diff autoRef={autoRef} suggestion={suggestion} editing={value === 'edit'} busy={status === 'running'} errorId={status === 'invalid' ? errorId : undefined} onChange={change}/>
    <Panel autoRef={autoRef} name="review" title="Review suggestion">
      <div className="review-actions"><button type="button" className="button light" data-guide="edit" onClick={edit}>Edit suggestion</button></div>
      {status === 'stale' && <p className="review-status" role="status" aria-live={autoplay ? "off" : "polite"}><i aria-hidden="true"/> Check superseded. Your suggestion is unchanged.</p>}
    </Panel>
    <Panel autoRef={autoRef} name="edit" title="Edit suggestion">
      <div className="review-actions">
        <button type="button" className="review-link" data-guide="interrupt" onClick={status === 'running' ? interrupt : () => setValue('review')}>
          {status === 'running' ? 'Interrupt check' : 'Back to review'}
        </button>
        <StepperNext render={<button />} className="button light review-check" data-guide="check" disabled={!suggestion.trim()} onBeforeNext={runCheck}>
          {status === 'running' ? 'Checking…' : 'Run check'}
        </StepperNext>
      </div>
      {status === 'running' ? (
        <p className="review-status" role="status" aria-live={autoplay ? "off" : "polite"}><i aria-hidden="true" /> Checking declaration…</p>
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
    <Panel autoRef={autoRef} name="checked" title="Suggestion checked">
      <div className="review-actions"><button type="button" className="review-link" onClick={edit}>Edit again</button><button type="button" className="button light" data-guide="apply" disabled={!validCheck} onClick={apply}>Apply suggestion</button></div>
      <p className="review-status" role="status" aria-live={autoplay ? "off" : "polite"}><Icon name="check"/> Declaration passed.</p>
    </Panel>
    <Panel autoRef={autoRef} name="applied" title="Suggestion applied">
      <div className="review-actions"><button type="button" className="review-link" onClick={edit}>Edit again</button></div>
      <p className="review-status" role="status" aria-live={autoplay ? "off" : "polite"}><Icon name="check"/> Applied to preview only.</p>
    </Panel>
    </div>
  </div>;
}

export function CodeReview() {
  return <StepperProvider steps={steps} defaultValue="review"><ReviewFlow/></StepperProvider>;
}
