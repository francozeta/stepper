"use client";

import { useState } from "react";
import Link from "next/link";
import { CodeBlock, CodeBlockActions, CodeBlockCopyButton, CodeBlockContent } from "./ui/code-block";
import { registryInstallCommands, installationPrompt } from "@/lib/stepper-install";

type Manager = keyof typeof registryInstallCommands;
export function InstallCommand() {
  const [manager, setManager] = useState<Manager>("pnpm");
  const command = registryInstallCommands[manager];
  const prompt = installationPrompt(command);
  return (
    <CodeBlock className="install-code" size="sm">
      <div className="install-select">
        <fieldset aria-label="Package manager">
          {(Object.keys(registryInstallCommands) as Manager[]).map(option => (
            <label key={option} className="relative">
              <input className="peer sr-only" type="radio" name="install-manager" checked={manager === option} onChange={() => setManager(option)} />
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
        <CodeBlockActions><CodeBlockCopyButton value={command} copyLabel={`Copy ${manager} command`} /></CodeBlockActions>
      </div>
      <CodeBlockContent wrap aria-label="Install command">{command}</CodeBlockContent>
      <div className="install-row install-prompt">
        <details className="install-prompt-details">
          <summary>Install with an agent</summary>
          <p className="install-prompt-text">{prompt}</p>
        </details>
        <CodeBlockActions><CodeBlockCopyButton value={prompt} copyLabel="Copy agent prompt" /></CodeBlockActions>
      </div>
      <div className="install-resources">
        <a href="/llms.txt">llms.txt</a><a href="/llms-full.txt">Full Markdown docs</a><Link href="/docs/installation">Installation guide</Link>
      </div>
    </CodeBlock>
  );
}
