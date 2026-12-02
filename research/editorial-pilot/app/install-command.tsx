"use client"
import * as React from "react"
import { Tabs } from "@base-ui/react/tabs"
import { CodeBlock, CodeBlockHeader, CodeBlockContent, CodeBlockActions, CodeBlockCopyButton } from "./ui/code-block"

const registry = "https://francozeta-stepper.vercel.app/stepper.json"
const commands = {
  pnpm: "pnpm dlx shadcn@latest add " + registry,
  npm: "npx shadcn@latest add " + registry,
  yarn: "yarn dlx shadcn@latest add " + registry,
  bun: "bunx shadcn@latest add " + registry,
} as const
type Manager = keyof typeof commands
export function InstallCommand() {
  const [manager, setManager] = React.useState<Manager>("pnpm")
  return (
    <Tabs.Root className="install-tabs" value={manager} onValueChange={(value) => setManager(value as Manager)}>
      <CodeBlock className="install-code" size="sm">
        <CodeBlockHeader>
          <svg className="terminal-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m3 4 4 4-4 4M9 12h4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <Tabs.List aria-label="Package manager" className="manager-list">
            {(Object.keys(commands) as Manager[]).map(name => <Tabs.Tab key={name} value={name}>{name}</Tabs.Tab>)}
          </Tabs.List>
          <CodeBlockActions><CodeBlockCopyButton value={commands[manager]} copyLabel={"Copy " + manager + " install command"} /></CodeBlockActions>
        </CodeBlockHeader>
        {(Object.keys(commands) as Manager[]).map(name => <Tabs.Panel key={name} value={name}><CodeBlockContent aria-label={name + " install command"} wrap>{commands[name]}</CodeBlockContent></Tabs.Panel>)}
      </CodeBlock>
    </Tabs.Root>
  )
}
