'use client';
import * as React from 'react';
import { StepperProvider, StepperContent, StepperNext, useStepper } from '@francozeta/stepper';

const stages = [
  { value: 'draft' },
  { value: 'access' },
  { value: 'review' },
] as const;
type Stage = typeof stages[number]['value'];
const guard = () => new Promise<boolean>(resolve => setTimeout(() => resolve(true), 1200));

function Note() {
  const { value, setValue } = useStepper<Stage>();
  const [title,setTitle] = React.useState('A small observation');
  const [access,setAccess] = React.useState('Private');
  const [saved,setSaved] = React.useState(false);
  const area = React.useRef<HTMLDivElement>(null);
  const last = React.useRef(value);
  React.useEffect(() => {
    if (last.current !== value) {
      last.current = value;
      area.current?.querySelector<HTMLElement>('[data-state="active"] h3')?.focus();
    }
  }, [value]);
  function go(target: Stage) {
    setSaved(false);
    setValue(target);
  }
  return (
    <div className="demo">
      
      <div className="demo-panels" ref={area}>
        <StepperContent value="draft" keepMounted aria-labelledby="draft-title">
          <h3 id="draft-title" tabIndex={-1}>New note</h3>
          <label htmlFor="note-title" className="sr-only">Title</label>
          <input id="note-title" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Untitled note" />
          <div className="demo-actions">
            <button className="inline-link" onClick={() => go('review')}>Review</button>
            <StepperNext
              render={<button className="button light" />}
              onBeforeNext={guard}
            >
              Continue
            </StepperNext>
          </div>
        </StepperContent>
        <StepperContent value="access" keepMounted aria-labelledby="access-title">
          <h3 id="access-title" tabIndex={-1}>Visibility</h3>
          <fieldset><legend className="sr-only">Visibility</legend>
            {['Private','Public'].map(option=><label className="radio" key={option}><input type="radio" name="access" checked={access===option} onChange={()=>setAccess(option)}/><span>{option}</span></label>)}
          </fieldset>
          <div className="demo-actions"><button className="inline-link" onClick={()=>go('draft')}>Back</button><StepperNext render={<button className="button light"/>}>Review</StepperNext></div>
        </StepperContent>
        <StepperContent value="review" keepMounted aria-labelledby="review-title">
          <h3 id="review-title" tabIndex={-1}>{saved?'Saved':'Review'}</h3>
          <dl className="summary"><div><dt>Title</dt><dd>{title||'Untitled note'}</dd><button className="inline-link" onClick={()=>go('draft')}>Edit</button></div><div><dt>Visibility</dt><dd>{access}</dd><button className="inline-link" onClick={()=>go('access')}>Change</button></div></dl>
          <div className="demo-actions"><button className="button light" disabled={saved} onClick={()=>setSaved(true)}>{saved?'Saved':'Save'}</button></div>
        </StepperContent>
      </div>
    </div>
  );
}
export function Demo() {
  return (
    <StepperProvider
      steps={stages}
      defaultValue="draft"
    >
      <Note />
    </StepperProvider>
  );
}
