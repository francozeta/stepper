import { CodeBlock, CodeBlockActions, CodeBlockCopyButton } from './ui/code-block';

const installTool = 'pnpm';
const registryOrigin = 'https://francozeta-stepper.vercel.app';
const registryPath = '/stepper.json';
const installArguments = 'dlx shadcn@latest add';
const installCommand = `${installTool} ${installArguments} ${registryOrigin}${registryPath}`;
const productionPrompt = `Integrate Stepper into this React app using the public shadcn registry, not the V2 preview package.

Read the repository instructions and confirm pnpm and shadcn are configured. Then run:
${installCommand}

Review the generated stepper.tsx and dependency changes before wiring it into the existing flow. If stepper.tsx already exists, show the diff before replacing it. Reuse the app’s UI primitives and tokens. Keep form data, validation and final submission in the app.

Test keyboard navigation, focus, back and next, and that draft inputs survive navigation. Run the project’s relevant checks and summarize the diff. Do not merge, deploy or publish.`;

export function InstallCommand() {
  return (
    <CodeBlock className="install-code" size="sm">
      <div className="install-row">
        <code className="install-command" dir="ltr">
          <span className="install-program">{installTool}</span>{' '}{installArguments}{' '}
          {registryOrigin}<wbr />{registryPath}
        </code>
        <CodeBlockActions>
          <CodeBlockCopyButton value={installCommand} copyLabel="Copy pnpm command" />
        </CodeBlockActions>
      </div>
      <div className="install-row install-prompt">
        <details className="install-prompt-details">
          <summary>Production prompt</summary>
          <p className="install-prompt-text">{productionPrompt}</p>
        </details>
        <CodeBlockActions>
          <CodeBlockCopyButton value={productionPrompt} copyLabel="Copy production prompt" />
        </CodeBlockActions>
      </div>
    </CodeBlock>
  );
}
