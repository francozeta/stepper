import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const __filename = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(__filename), "..");

async function readText(filePath) {
  return readFile(path.join(root, filePath), "utf8");
}

async function readJson(filePath) {
  return JSON.parse(await readText(filePath));
}

function normalizeLineEndings(value) {
  return value.replace(/\r\n/g, "\n");
}

describe("project infrastructure", () => {
  it("declares the registry workspace and Turbo task graph", async () => {
    const vercelIgnore = await readText(".vercelignore");
    const workspace = await readText("pnpm-workspace.yaml");
    const turbo = await readJson("turbo.json");
    const packageJson = await readJson("package.json");

    expect(vercelIgnore).toContain("node_modules");
    expect(vercelIgnore).toContain(".next");
    expect(workspace).toContain('"."');
    expect(workspace).not.toContain('"packages/*"');
    expect(packageJson.devDependencies).toHaveProperty("turbo");
    expect(turbo.tasks.build.dependsOn).toContain("^build");
    expect(turbo.tasks.dev.persistent).toBe(true);
    expect(turbo.tasks["registry:build"].outputs).toContain(
      "registry/default/**"
    );
    expect(turbo.tasks["registry:build"].outputs).toContain("public/*.json");
    expect(turbo.tasks).not.toHaveProperty("package:build");
  });

  it("builds a public shadcn registry from the root registry manifest", async () => {
    const packageJson = await readJson("package.json");
    const registry = await readJson("registry.json");
    const defaultRegistry = await readJson("registry/default/registry.json");
    const publicRegistry = await readJson("public/registry.json");
    const compatibilityItems = await Promise.all([
      readJson("registry/default/examples/stepper-demo.json"),
      readJson("registry/default/examples/stepper-intent-onboarding.json"),
    ]);

    expect(packageJson.scripts["registry:build"]).toContain("shadcn build");
    expect(packageJson.scripts["registry:build"]).toContain(
      "shadcn registry validate"
    );
    expect(packageJson.scripts["registry:check"]).toContain("shadcn build");
    expect(packageJson.scripts["registry:check"]).toContain(
      "shadcn registry validate"
    );
    expect(packageJson.scripts).not.toHaveProperty("package:build");
    expect(packageJson.scripts.check).not.toContain("package:build");
    expect(registry).toMatchObject({
      name: "stepper",
      homepage: "https://francozeta-stepper.vercel.app",
    });
    expect(registry.include).toEqual(["registry/default/registry.json"]);
    expect(registry).not.toHaveProperty("items");
    expect(defaultRegistry).toMatchObject({
      $schema: "https://ui.shadcn.com/schema/registry.json",
    });
    expect(publicRegistry.items.map(({ name }) => name)).toEqual(["stepper"]);
    expect(defaultRegistry.items).toEqual([
        expect.objectContaining({
          name: "stepper",
          type: "registry:ui",
          files: expect.arrayContaining([
            expect.objectContaining({
              path: "ui/stepper.tsx",
              target: "@ui/stepper.tsx",
            }),
          ]),
        }),
    ]);
    expect(compatibilityItems).toEqual([
        expect.objectContaining({
          name: "stepper-demo",
          type: "registry:block",
          files: expect.arrayContaining([
            expect.objectContaining({
              path: "examples/stepper-demo.tsx",
              target: "@components/stepper-demo.tsx",
            }),
          ]),
        }),
        expect.objectContaining({
          name: "stepper-intent-onboarding",
          type: "registry:block",
          dependencies: expect.arrayContaining(["react-icons"]),
          registryDependencies: expect.arrayContaining([
            "button",
            "checkbox",
            "field",
            "input",
            "separator",
          ]),
          files: expect.arrayContaining([
            expect.objectContaining({
              path: "examples/stepper-intent-onboarding.tsx",
              target: "@components/stepper-intent-onboarding.tsx",
            }),
            expect.objectContaining({
              path: "components/stepper-logo.tsx",
              target: "@components/stepper-logo.tsx",
            }),
          ]),
        }),
    ]);
  });

  it("publishes the Stepper core as a single registry file", async () => {
    const source = await readText("components/ui/stepper.tsx");
    const registrySource = await readText("registry/default/ui/stepper.tsx");
    const publicItem = await readJson("public/stepper.json");
    const publicSource = publicItem.files.find(
      (file) => file.target === "@ui/stepper.tsx"
    )?.content;

    expect(normalizeLineEndings(registrySource)).toBe(
      normalizeLineEndings(source)
    );
    expect(normalizeLineEndings(publicSource)).toBe(
      normalizeLineEndings(source)
    );
    expect(registrySource).toContain('import { cn } from "cn"');
    expect(publicItem.dependencies).toContain("cn@^0.5.2");
    expect(publicItem.dependencies).not.toContain("@ui-sdk/react");
    expect(registrySource).toContain("function Stepper(");
    expect(registrySource).toContain("function StepperItem<");
    expect(registrySource).toContain("export type {");
    // Base-style registry transforms strip JSX asChild attributes. Keep
    // the internal compatibility transport outside that transform.
    expect(registrySource.match(/legacyAsChild=\{asChild\}/g)).toHaveLength(3);
    expect(registrySource).not.toContain("asChild={asChild}");
    expect(registrySource).not.toContain("./stepper/");
  });

  it("keeps Stepper core free of recursive JSX step inference", async () => {
    const stepperSource = await readText("components/ui/stepper.tsx");

    expect(stepperSource).not.toContain("function collectSteps");
    expect(stepperSource).not.toContain("function hasStepperPrimitiveChild");
    expect(stepperSource).not.toContain("function resolveSteps");
    expect(stepperSource).not.toContain("__stepperPrimitive");
    expect(stepperSource).not.toContain("getStepperPrimitiveName");
    expect(stepperSource).not.toContain("markStepperPrimitive");
    expect(stepperSource).not.toContain("function shouldUseDefaultTrigger");
    expect(stepperSource).not.toContain("type FallbackSyncState");
    expect(stepperSource).not.toContain("function shouldSyncFallback");
    expect(stepperSource).not.toContain("fallbackSyncState");
    expect(stepperSource).not.toContain("compareDocumentPosition");
    expect(stepperSource).not.toContain("function sortRegisteredSteps");
    expect(stepperSource).not.toContain("function areRegisteredStepsEqual");
    expect(stepperSource).not.toContain("stepOrderRef");
  });

  it("keeps the single-file Stepper core navigable", async () => {
    const stepperSource = await readText("components/ui/stepper.tsx");

    [
      "// Types",
      "// Helpers",
      "// Context",
      "// Internal Hooks",
      "// Root",
      "// List",
      "// Item",
      "// Trigger",
      "// Content",
      "// Navigation",
      "// Exports",
    ].forEach((section) => {
      expect(stepperSource).toContain(section);
    });
  });

  it("automates registry version releases without npm publishing", async () => {
    const packageJson = await readJson("package.json");
    const releaseWorkflow = await readText(".github/workflows/release-please.yml");
    const releaseTagWorkflow = await readText(".github/workflows/release-tag.yml");
    const verifyWorkflow = await readText(".github/workflows/verify.yml");
    const releaseConfig = await readJson("release-please-config.json");
    const releaseManifest = await readJson(".release-please-manifest.json");

    expect(releaseWorkflow).toContain("googleapis/release-please-action@v5");
    expect(releaseWorkflow).toContain("config-file: release-please-config.json");
    expect(releaseWorkflow).toContain(
      "manifest-file: .release-please-manifest.json"
    );
    expect(releaseWorkflow).not.toContain("NPM_TOKEN");
    expect(releaseWorkflow).not.toContain("npm publish");
    expect(releaseTagWorkflow).toContain('tags:');
    expect(releaseTagWorkflow).toContain("branches:");
    expect(releaseTagWorkflow).toContain('"v*.*.*-*"');
    expect(releaseTagWorkflow).toContain("gh release create");
    expect(releaseTagWorkflow).toContain("release_flags=(--prerelease --latest=false)");
    expect(releaseTagWorkflow).toContain('-F "prerelease=$prerelease"');
    expect(releaseTagWorkflow).toContain('-f "make_latest=$make_latest"');
    expect(verifyWorkflow).toContain("actions/checkout@v6");
    expect(verifyWorkflow).toContain("pnpm/action-setup@v6");
    expect(verifyWorkflow).toContain("actions/setup-node@v6");
    expect(verifyWorkflow).toContain("pnpm check");

    expect(releaseConfig).toMatchObject({
      "release-type": "node",
      versioning: "prerelease",
      prerelease: true,
      "prerelease-type": "beta",
      "include-component-in-tag": false,
      "include-v-in-tag": true,
      packages: {
        ".": {
          "changelog-path": "CHANGELOG.md",
          "pull-request-title-pattern": "chore(release): v${version}",
        },
      },
    });
    expect(releaseConfig["changelog-sections"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "feat", section: "Features" }),
        expect.objectContaining({ type: "fix", section: "Bug Fixes" }),
        expect.objectContaining({ type: "docs", section: "Documentation" }),
      ])
    );
    expect(releaseManifest["."]).toBe(packageJson.version);
  });

  it("enforces Conventional Commits locally with commitlint and Husky", async () => {
    const packageJson = await readJson("package.json");
    const commitlintConfig = await readText("commitlint.config.mjs");
    const commitMessageHook = await readText(".husky/commit-msg");

    expect(packageJson.scripts.commitlint).toBe("commitlint");
    expect(packageJson.scripts.prepare).toBe("husky");
    expect(packageJson.devDependencies).toHaveProperty("@commitlint/cli");
    expect(packageJson.devDependencies).toHaveProperty(
      "@commitlint/config-conventional"
    );
    expect(packageJson.devDependencies).toHaveProperty("husky");
    expect(commitlintConfig).toContain("@commitlint/config-conventional");
    expect(commitMessageHook.trim()).toBe('pnpm commitlint --edit "$1"');
  });

  it("declares MDX docs as a generated content source", async () => {
    const packageJson = await readJson("package.json");
    const tsconfig = await readJson("tsconfig.json");
    const eslintConfig = await readText("eslint.config.mjs");
    const sourceConfig = await readText("source.config.ts");
    const nextConfig = await readText("next.config.mjs");

    expect(packageJson.scripts["docs:source"]).toBe("fumadocs-mdx");
    expect(packageJson.dependencies).toHaveProperty("fumadocs-core");
    expect(packageJson.dependencies).toHaveProperty("fumadocs-mdx");
    expect(tsconfig.compilerOptions.paths["collections/*"]).toEqual([
      "./.source/*",
    ]);
    expect(sourceConfig).toContain('dir: "content/docs"');
    expect(nextConfig).toContain('from "fumadocs-mdx/next"');
    expect(nextConfig).toContain('destination: "/stepper.json"');
    expect(nextConfig).toContain('source: "/r/:path*"');
    expect(eslintConfig).toContain('".source/**"');
  });
});
