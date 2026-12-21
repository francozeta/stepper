import { registryUrl, siteConfig } from "./site";

const item = registryUrl(siteConfig.registryItem);
export const registryInstallCommands = {
  pnpm: `pnpm dlx shadcn@latest add ${item}`,
  npm: `npx shadcn@latest add ${item}`,
  yarn: `yarn dlx shadcn@latest add ${item}`,
  bun: `bunx shadcn@latest add ${item}`,
};

export function installationPrompt(command: string) {
  return `Integrate Stepper into my existing React app.

1. Read the project's instructions, package manager, components.json and existing UI. Require Node 22+, TypeScript and Tailwind v4 for the source registry.
2. Read ${registryUrl("/llms.txt")} and ${registryUrl("/markdown/installation.md")}. Inspect the registry item and preview changes with the project's package manager (shadcn add --dry-run or --diff). Do not overwrite customized files or change the theme/preset.
3. Install the source using the matching package manager:
${command}
4. Compose the requested flow with typed step IDs, app-owned draft state and validation. Guard every navigation path that needs validation; keep final submission and authorization app-owned. Do not create a second workflow engine.
5. Test keyboard/focus, back/next, rejected and interrupted async checks, retained inputs and reduced motion. Run the project's relevant checks and report the diff and limitations.

The npm beta is not published yet. Do not merge, deploy or publish without approval.`;
}
