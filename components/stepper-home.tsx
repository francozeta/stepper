import Link from "next/link";

import { StepperHomeDemo } from "@/components/stepper-home-demo";

function StepperHome() {
  return (
    <main className="min-h-dvh bg-background px-5 py-12 text-foreground sm:px-8 sm:py-24">
      <div className="mx-auto flex w-full max-w-[29rem] flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">Stepper</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            A composable progress and navigation primitive for React.
          </p>
        </header>

        <StepperHomeDemo />

        <p className="text-sm leading-6 text-muted-foreground">
          Your interface, your workflow. Try going back while Continue is checking
          your preferences.
        </p>

        <nav aria-label="Resources" className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <Link href="/docs/installation" className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">
            Documentation
          </Link>
          <a href="https://github.com/francozeta/stepper" className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">
            GitHub
          </a>
        </nav>
      </div>
    </main>
  );
}

export { StepperHome };
