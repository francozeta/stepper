import { Demo } from './demo';
import { demoSource } from './demo-source';
import { codeToTokens } from 'shiki';
import { CodeBlock, CodeBlockHeader, CodeBlockTitle, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent, CodeBlockLine } from './ui/code-block';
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

export default async function Page() {
  const { tokens } = await codeToTokens(demoSource, { lang: 'tsx', theme: 'vesper' });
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

      <section className="section" id="example" aria-labelledby="example-title">
        <div className="section-note">Interaction</div>
        <div className="section-body">
          <h2 id="example-title">Navigation, not a layout.</h2>
        </div>
        <div className="showcase">
          <div className="interface-study">
            <div className="workspace">
              <div className="workspace-header">Notes</div>
              <Demo />
            </div>
          </div>
          <figure className="source-study">
            <CodeBlock className="source-code">
              <CodeBlockHeader>
                <CodeBlockTitle>demo.tsx</CodeBlockTitle>
                <CodeBlockActions><span className="source-label">Excerpt</span><CodeBlockCopyButton value={demoSource} copyLabel="Copy demo excerpt" /></CodeBlockActions>
              </CodeBlockHeader>
              <CodeBlockContent aria-label="Demo source">{tokens.map((line, i) => <CodeBlockLine key={i}>{line.length ? line.map((token,j) => <span key={j} style={{color:token.color}}>{token.content}</span>) : null}</CodeBlockLine>)}</CodeBlockContent>
            </CodeBlock>
          </figure>
        </div>
      </section>

      <section className="section" id="installation" aria-labelledby="installation-title">
        <div className="section-note">Implementation</div>
        <div className="section-body install">
          <h2 id="installation-title">Install Stepper.</h2>
          <InstallCommand />
          <p className="install-note">Adds <code>stepper.tsx</code>. The demo uses V2; this command installs the current registry release.</p>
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
