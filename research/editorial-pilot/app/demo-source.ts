// Excerpt from demo.tsx: an async advance and a direct jump to Review.
export const demoSource = `function go(target: Stage) {
  setSaved(false);
  setValue(target);
}

// Inside the draft step
<button className="inline-link" onClick={() => go('review')}>
  Review
</button>
<StepperNext
  render={<button className="button light" />}
  onBeforeNext={guard}
>
  Continue
</StepperNext>`;
