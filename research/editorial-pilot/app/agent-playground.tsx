'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { StepperContent, StepperNext, StepperProvider, useStepper } from '@francozeta/stepper';
import './agent-playground.css';

const states = [{ value: 'request' }, { value: 'direction' }, { value: 'edit' }, { value: 'preview' }] as const;
type State = typeof states[number]['value'];
type Style = 'minimal' | 'expressive';
const initial = 'Build a customer dashboard with revenue and activity.';

function Icon({ kind }: { kind: 'terminal' | 'arrow' | 'reset' | 'check' }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === 'terminal' ? <><path d="m5 7 5 5-5 5M13 17h6"/></> : kind === 'arrow' ? <path d="M7 17 17 7M7 7h10v10"/> : kind === 'reset' ? <><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></> : <path d="m5 12 4 4 10-10"/>}
  </svg>;
}

function Panel({ name, title, children }: { name: State; title: string; children: ReactNode }) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const { value } = useStepper<State>();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (value === name) heading.current?.focus({ preventScroll: true });
  }, [name, value]);
  return <StepperContent value={name} keepMounted aria-labelledby={id} className="agent-panel">
    <h3 id={id} ref={heading} tabIndex={-1}>{title}</h3>
    {children}
  </StepperContent>;
}

function Dashboard({ style, thumbnail = false }: { style: Style; thumbnail?: boolean }) {
  return <div className="agent-dashboard" data-style={style} aria-hidden={thumbnail || undefined}>
    <div className="agent-dash-head"><span><i/> Overview</span><small>Last 30 days</small></div>
    <div className="agent-dash-metrics">
      <div><small>Revenue</small><b>$12,840</b><span>+12.8%</span></div>
      <div><small>Customers</small><b>1,284</b><span>+8.2%</span></div>
    </div>
    <div className="agent-dash-chart"><div><small>Activity</small><small>Nov</small></div><svg viewBox="0 0 260 74" role={thumbnail ? undefined : 'img'} aria-label={thumbnail ? undefined : 'Illustrative activity chart trending upward'}>
      <path d="M0 18h260M0 37h260M0 56h260" stroke="currentColor" opacity=".12" fill="none"/>
      {[25,34,29,43,39,49,43,56,48,64,57,70].map((h,i) => <rect key={i} x={i*22+2} y={74-h} width="13" height={h} rx="1.5" fill="currentColor" opacity={i===11 ? 1 : .45}/>)}
    </svg></div>
  </div>;
}

function Flow() {
  const { setValue } = useStepper<State>();
  const [prompt, setPrompt] = useState(initial);
  const [style, setStyle] = useState<Style>('minimal');
  const [phase, setPhase] = useState<'idle' | 'working' | 'ready' | 'late'>('idle');
  const interrupted = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resolve = useRef<((result: boolean) => void) | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
    resolve.current?.(false);
  }, []);
  function generate() {
    interrupted.current = false;
    setPhase('working');
    return new Promise<boolean>(done => {
      resolve.current = done;
      timer.current = setTimeout(() => {
        setPhase(interrupted.current ? 'late' : 'ready');
        resolve.current = null;
        timer.current = null;
        done(true);
      }, 2300);
    });
  }
  function takeOver() {
    interrupted.current = true;
    setValue('edit');
  }
  function openRequest() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    resolve.current?.(false);
    resolve.current = null;
    interrupted.current = false;
    setPhase('idle');
    setValue('request');
  }
  const input = (name: string) => <label className="agent-field">{name}<textarea rows={3} value={prompt} onChange={e=>setPrompt(e.target.value)} /></label>;
  return <>
    <Panel name="request" title="What would you like to build?">
      {phase === 'working' ? <div className="agent-working">
        <span className="agent-status" role="status"><i/> Agent is preparing a direction</span>
        <p>{prompt}</p>
        <button type="button" className="button quiet" onClick={takeOver}>Take over</button>
      </div> : input('Your request')}
      <div className="agent-actions">
        <span className="agent-note">Simulated agent</span>
        <StepperNext className="button light agent-generate" disabled={!prompt.trim()} onBeforeNext={generate}>{phase === 'working' ? 'Preparing…' : 'Generate'} <Icon kind="arrow"/></StepperNext>
      </div>
    </Panel>
    <Panel name="edit" title="Your request, your control.">
      {input('Edit request')}
      <p className="agent-status" role="status"><i data-idle={phase !== 'working'}/>{phase === 'late' ? 'Previous result ignored. Your edit is intact.' : 'You took over. The earlier request may still finish.'}</p>
      <div className="agent-actions"><span className="agent-note">No changes lost</span><button type="button" className="button light" disabled={!prompt.trim()} onClick={() => setValue('direction')}>Choose direction</button></div>
    </Panel>
    <Panel name="direction" title="Choose a visual direction.">
      <p className="agent-note">Two interpretations of the same dashboard.</p>
      <div className="agent-options" role="group" aria-label="Visual direction">
        {(['minimal','expressive'] as const).map(option => <button key={option} type="button" className="agent-option" aria-pressed={style===option} onClick={()=>setStyle(option)}>
          <Dashboard style={option} thumbnail />
          <span>{option === 'minimal' ? 'Minimal' : 'Expressive'}{style===option && <Icon kind="check"/>}</span>
        </button>)}
      </div>
      <div className="agent-actions"><button type="button" className="agent-link" onClick={openRequest}>Edit request</button><button type="button" className="button light" onClick={()=>setValue('preview')}>Apply direction <Icon kind="arrow"/></button></div>
    </Panel>
    <Panel name="preview" title="Your dashboard.">
      <Dashboard style={style}/>
      <p className="agent-note">Illustrative preview. No code was generated.</p>
      <div className="agent-actions"><button type="button" className="agent-link" onClick={openRequest}>Edit request</button><button type="button" className="button quiet" onClick={()=>setValue('direction')}>Change direction</button></div>
    </Panel>
  </>;
}

export function AgentPlayground() {
  const [run, setRun] = useState(0);
  return <div className="agent-frame">
    <header className="agent-chrome"><span><span className="agent-icon"><Icon kind="terminal"/></span> Playground</span><button type="button" className="agent-reset" aria-label="Reset playground" onClick={()=>setRun(r=>r+1)}><Icon kind="reset"/></button></header>
    <StepperProvider key={run} steps={states} defaultValue="request"><Flow/></StepperProvider>
  </div>;
}
