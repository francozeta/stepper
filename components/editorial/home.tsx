import Link from "next/link";
import "./editorial.css";
import { StepperHomeDemo } from '@/components/stepper-home-demo';
import { InstallCommand } from './install-command';
import { FlowSourceBlock } from './flow-source-block';

function Monolith() {
  return (
    <svg className="brand-mark" viewBox="0 0 52 52" fill="none" aria-hidden="true">
      <path className="monolith-body" fill="currentColor" d="M6 34H20V21H34V8H46V46H6Z"/>
      <path className="monolith-accent" fill="var(--accent)" d="M34 8H46V20H34Z"/>
    </svg>
  );
}

function ExternalArrow() {
  return <svg className="external-arrow" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false"><path d="M3 9L9 3M3 3H9V9" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function Page() {
  return (
    <main className="stepper-editorial page">
      <article id="top" className="reading intro">
        <header className="header">
          <a href="#top" className="brand-link" aria-label="Stepper home">
            <Monolith/>
          </a>
        </header>
        <h1>Stepper is</h1>
        <ol className="definitions" type="a">
          <li>A composable navigation primitive for React.</li>
          <li>A way to move between states without prescribing what progress looks like.</li>
        </ol>
        <p>Built on React and Base UI, Stepper separates navigation from presentation. <strong>Your interface is yours.</strong> Keep state intact, even when an action is interrupted.</p>
        <nav className="links" aria-label="Project links">
          <a className="button light" href="#example">Try it</a>
          <a className="button quiet" href="#installation">Get started</a>
        </nav>
      </article>

      <section className="section" id="example" aria-label="Interactive example">
        <div className="reading editorial-pair">
          <p>One flow, three interfaces. <strong>Change the presentation without losing your progress.</strong></p>
          <StepperHomeDemo />
          <p className="review-context">The application keeps your draft and validates the next step. Stepper handles navigation, including a change of mind during a check.</p>
          <FlowSourceBlock />
        </div>
      </section>

      <section className="section" id="installation" aria-label="Installation">
        <div className="reading editorial-pair">
          <p>Add <code>stepper.tsx</code> to your shadcn project. Compose your own <Link href="/docs/blocks" className="underline underline-offset-4">checkout or onboarding flow</Link>. Install the source today. The npm package is coming separately.</p>
          <InstallCommand />
        </div>
      </section>

      <footer className="reading footer">
        <div className="footer-brand">
          <Monolith />
          <a href="https://github.com/francozeta/stepper/blob/main/LICENSE">MIT</a>
        </div>
        <nav aria-label="Project resources">
          <Link href="/docs/installation">Docs <ExternalArrow /></Link>
          <a href="https://github.com/francozeta/stepper">GitHub <ExternalArrow /></a>
          <a href="https://francozeta.com">Franco Zeta <ExternalArrow/></a>
        </nav>
      </footer>
    </main>
  );
}
