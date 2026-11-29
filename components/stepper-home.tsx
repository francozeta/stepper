import Link from "next/link";

import { CodeBlockCommand } from "@/components/code-block-command";
import { StepperHomeDemo } from "@/components/stepper-home-demo";
import { StepperLogo } from "@/components/stepper-logo";
import { absoluteUrl, siteConfig } from "@/lib/site";

const registry = absoluteUrl(siteConfig.registryItem);
const installCommands = {
  pnpm: `pnpm dlx shadcn@latest add ${registry}`,
  npm: `npx shadcn@latest add ${registry}`,
  bun: `bunx shadcn@latest add ${registry}`,
};
const notes = [
  ["Progress is not a shape.", "Compose a numbered rail, a meter or your own interface."],
  ["Change your mind.", "Pending navigation respects newer intent, even during an async check."],
  ["Own your workflow.", "Typed React primitives, Base UI composition and no required form library."],
] as const;

function StepperHome() {
  return (
    <main className="min-h-dvh bg-background px-5 py-12 text-foreground sm:px-8 sm:py-20">
      <div className="mx-auto flex w-full max-w-[34rem] flex-col gap-9">
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <StepperLogo className="h-6 w-auto" />
              <h1 className="text-xl font-semibold tracking-tight">Stepper</h1>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">V2 preview</span>
          </div>
          <p className="text-[1.65rem] font-medium leading-[1.2] tracking-[-0.045em] sm:text-[2rem]">
            Make progress feel natural.
          </p>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">
            A composable progress and navigation primitive for React. Try the
            same flow in three different interfaces.
          </p>
        </header>

        <StepperHomeDemo />

        <section aria-labelledby="install-heading" className="grid gap-3">
          <h2 id="install-heading" className="text-sm font-medium">Installation</h2>
          <CodeBlockCommand {...installCommands} className="rounded-lg" />
          <p className="text-xs leading-5 text-muted-foreground">
            The public shadcn registry copies the source into your app. Use Node.js 22+
            and Tailwind CSS v4. This preview demonstrates the upcoming V2; the
            registry command follows the public release.
          </p>
          <Link href="/docs/installation" className="w-fit text-xs font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">Read installation guide</Link>
        </section>

        <section aria-labelledby="new-heading" className="grid gap-4 border-t border-border pt-6">
          <h2 id="new-heading" className="text-sm font-medium">What’s new in V2</h2>
          <dl className="grid gap-4">
            {notes.map(([title, description]) => (
              <div key={title} className="grid gap-1">
                <dt className="text-sm font-medium">{title}</dt>
                <dd className="text-sm leading-5 text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>
          <Link href="/drafts/anatomy" className="w-fit text-xs font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">Explore the presentation research</Link>
        </section>

        <nav aria-label="Resources" className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-5 text-sm">
          <Link href="/docs" className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">Documentation</Link>
          <Link href="/docs/changelog" className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">Changelog</Link>
          <a href={siteConfig.repository} className="font-medium underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-4">GitHub</a>
        </nav>
      </div>
    </main>
  );
}

export { StepperHome };
