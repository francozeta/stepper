// Excerpt from demo.tsx: the provider and the interruptible action.
export const demoSource = `<StepperProvider
  steps={stages}
  defaultValue="draft"
>
  <Note />
</StepperProvider>

// Inside Note
<StepperNext
  render={<button className="button light" />}
  onBeforeNext={guard}
>
  Continue
</StepperNext>`;
