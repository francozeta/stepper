'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperLabel,
  StepperList,
  StepperNext,
  StepperPrevious,
  useStepper,
} from '@francozeta/stepper';
import { Button } from './ui/button';

const issue = {
  title: 'Metrics double after a refresh',
  impact: 'Affects dashboards after changing the date range.',
};
const stages = [
  { value: 'draft', label: 'Draft' },
  { value: 'check', label: 'Check' },
  { value: 'review', label: 'Review' },
] as const;
const views = [
  { value: 'steps', label: 'Steps' },
  { value: 'meter', label: 'Meter' },
  { value: 'hidden', label: 'Hidden' },
] as const;
const replayDelay = 4500;

type Stage = (typeof stages)[number]['value'];
type ProgressView = (typeof views)[number]['value'];
type CheckStatus = 'ready' | 'checking' | 'finished';
type PendingCheck = { result: Promise<boolean>; cancel: () => void };

function ReplayGraphic() {
  return (
    <figure className="report-evidence">
      <figcaption>Dashboard replay</figcaption>
      <svg viewBox="0 0 180 48" preserveAspectRatio="none" fill="none" aria-hidden="true">
        <path className="replay-grid" d="M0 12h180M0 24h180M0 36h180M36 0v48m36-48v48m36-48v48m36-48v48" />
        <path className="replay-expected" d="m0 37 20-2 20 1 23-5 24-2 15-2 19-2 24 2 17-4 18 1" vectorEffect="non-scaling-stroke" />
        <path className="replay-observed" d="m0 37 20-2 20 1 23-5 24-2 15-2 19-14 24 3 17-7 18 2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="replay-legend">
        <span data-series="observed">Observed</span>
        <span data-series="expected">Expected</span>
      </div>
    </figure>
  );
}

function Progress({ view, onViewChange }: { view: ProgressView; onViewChange: (view: ProgressView) => void }) {
  const groupName = useId();
  const { currentIndex, totalSteps, value } = useStepper<Stage>();
  const currentLabel = stages[currentIndex]?.label;

  return (
    <div className="report-progress">
      <fieldset className="report-view">
        <legend className="sr-only">Progress view</legend>
        <span aria-hidden="true">Progress view</span>
        <div className="report-options">
          {views.map(option => (
            <label key={option.value}>
              <input
                className="sr-only"
                type="radio"
                name={groupName}
                value={option.value}
                checked={view === option.value}
                onChange={() => onViewChange(option.value)}
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {view === 'steps' && (
        <StepperList aria-label="Report stages">
          {stages.map((stage, index) => (
            <StepperItem
              key={stage.value}
              value={stage.value}
              defaultTrigger={false}
              aria-current={stage.value === value ? 'step' : undefined}
            >
              <StepperIndicator>{index < currentIndex ? '✓' : index + 1}</StepperIndicator>
              <StepperLabel>{stage.label}</StepperLabel>
            </StepperItem>
          ))}
        </StepperList>
      )}
      {view === 'meter' && (
        <div className="report-meter">
          <progress
            aria-label="Report progress"
            aria-valuetext={`${currentLabel}, step ${currentIndex + 1} of ${totalSteps}`}
            value={currentIndex + 1}
            max={totalSteps}
          />
          <span aria-hidden="true">{currentIndex + 1} / {totalSteps}</span>
        </div>
      )}
    </div>
  );
}

function Panel({ value, title, children }: { value: Stage; title: string; children: ReactNode }) {
  const headingId = useId();
  return (
    <StepperContent value={value} keepMounted className="report-panel" aria-labelledby={headingId}>
      <h4 id={headingId} tabIndex={-1}>{title}</h4>
      {children}
    </StepperContent>
  );
}

function ReportFlow({ titleId }: { titleId: string }) {
  const { value, setValue } = useStepper<Stage>();
  const [view, setView] = useState<ProgressView>('steps');
  const [impact, setImpact] = useState(issue.impact);
  const [checkStatus, setCheckStatus] = useState<CheckStatus>('ready');
  const [editingReview, setEditingReview] = useState(false);
  const pending = useRef<PendingCheck | null>(null);
  const panels = useRef<HTMLDivElement>(null);
  const previousStage = useRef(value);

  useEffect(() => () => pending.current?.cancel(), []);
  useEffect(() => {
    if (previousStage.current === value) return;
    previousStage.current = value;
    panels.current?.querySelector<HTMLElement>('[data-state="active"] h4')?.focus({ preventScroll: true });
  }, [value]);

  function runReplayCheck() {
    if (pending.current) return pending.current.result;

    setCheckStatus('checking');
    let cancel = () => {};
    const result = new Promise<boolean>(resolve => {
      const timer = window.setTimeout(() => {
        pending.current = null;
        setCheckStatus('finished');
        resolve(true);
      }, replayDelay);
      cancel = () => {
        window.clearTimeout(timer);
        resolve(false);
      };
    });
    pending.current = { result, cancel };
    return result;
  }

  function reset() {
    pending.current?.cancel();
    pending.current = null;
    setImpact(issue.impact);
    setCheckStatus('ready');
    setEditingReview(false);
    setView('steps');
    setValue('check');
  }

  const returningToReview = value === 'draft' && editingReview;
  const nextLabel = value === 'draft' ? 'Check replay'
    : checkStatus === 'finished' ? 'Review report'
    : checkStatus === 'checking' ? 'Wait for check'
    : 'Start check';
  const status = checkStatus === 'checking' ? 'Checking the replay…'
    : checkStatus === 'ready' ? 'Simulated replay'
    : value === 'draft' ? 'Check finished. Draft kept.'
    : 'Replay check complete';

  return (
    <>
      <div className="report-chrome">
        <span className="report-identity">
          <span className="report-icon">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="5" y="5" width="14" height="14" rx="3" />
              <path d="M9 10h6M9 14h4" />
            </svg>
          </span>
          <span>Issues <span className="report-slash" aria-hidden="true">/</span> <b>MET-024</b></span>
        </span>
        <Button variant="ghost" size="action" onClick={reset}>Reset demo</Button>
      </div>

      <div className="report-body">
        <h3 id={titleId}>{issue.title}</h3>
        <div className="report-workspace">
          <ReplayGraphic />
          <div className="report-panels" ref={panels}>
            <Panel value="draft" title="Edit the draft">
              <label className="report-field">
                Impact
                <textarea rows={2} value={impact} onChange={event => setImpact(event.target.value)} />
              </label>
            </Panel>
            <Panel value="check" title="Check the replay">
              <p>Compare the metrics before and after the date range changed.</p>
            </Panel>
            <Panel value="review" title="Review the report">
              <dl className="report-summary">
                <dt>Impact</dt>
                <dd>{impact.trim() || '—'}</dd>
              </dl>
            </Panel>
          </div>
        </div>
      </div>

      <div className="report-footer">
        <p className="report-status" role="status" data-state={checkStatus}>{status}</p>
        <div className="report-actions">
          <StepperPrevious hidden={value !== 'check'} render={<Button variant="quiet" size="action" />}>
            Back to draft
          </StepperPrevious>
          <StepperNext
            hidden={value === 'review' || returningToReview}
            render={<Button variant="light" size="action" />}
            onBeforeNext={value === 'check' && checkStatus !== 'finished' ? runReplayCheck : undefined}
          >
            <span className="report-next-label">{nextLabel}</span>
            <span className="report-pending-label">Checking…</span>
          </StepperNext>
          {value === 'review' && (
            <Button variant="light" size="action" onClick={() => {
              setEditingReview(true);
              setValue('draft');
            }}>Edit impact</Button>
          )}
          {returningToReview && (
            <Button variant="light" size="action" onClick={() => {
              setEditingReview(false);
              setValue('review');
            }}>Back to review</Button>
          )}
        </div>
      </div>

      <Progress view={view} onViewChange={setView} />
    </>
  );
}

export function ReportDemo() {
  const titleId = useId();
  return (
    <Stepper steps={stages} defaultValue="check" className="report-frame" role="region" aria-labelledby={titleId}>
      <ReportFlow titleId={titleId} />
    </Stepper>
  );
}
