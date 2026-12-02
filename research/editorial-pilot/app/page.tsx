import { ReportScene } from './report-scenes';
import { InstallCommand } from './install-command';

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
    <main className="page">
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

      <section className="section" id="example" aria-label="Interactive examples">
        <div className="reading editorial-flow report-flow">
          <div className="editorial-pair" id="direct-edit">
            <p>A report is already in review. Choose <strong>Edit impact</strong> to change just that field, then go straight back to the summary.</p>
            <ReportScene scene="edit" />
          </div>
          <div className="editorial-pair" id="interruption">
            <p>Start a check, then go <strong>Back to draft</strong>. The result arrives after you’ve left, without taking you away from your edit.</p>
            <ReportScene scene="check" />
          </div>
          <div className="editorial-pair" id="agent-handoff">
            <p>Let a simulated agent draft the report from a replay. <strong>Take over the same draft</strong>, make a change, and decide whether to submit it.</p>
            <ReportScene scene="agent" />
          </div>
        </div>
      </section>

      <section className="section" id="installation" aria-label="Installation">
        <div className="reading editorial-pair">
          <p>In a project already set up with shadcn, this command adds <code>stepper.tsx</code> from the public registry. The examples above use the V2 preview.</p>
          <InstallCommand />
        </div>
      </section>

      <footer className="reading footer">
        <div className="footer-brand">
          <Monolith />
          <a href="https://github.com/francozeta/stepper/blob/main/LICENSE">MIT</a>
        </div>
        <nav aria-label="Project resources">
          <a href="https://francozeta-stepper.vercel.app/docs">Docs <ExternalArrow /></a>
          <a href="https://github.com/francozeta/stepper">GitHub <ExternalArrow /></a>
          <a href="https://francozeta.com">Franco Zeta <ExternalArrow/></a>
        </nav>
      </footer>
    </main>
  );
}
