import { codeToHtml } from "shiki";
import {
  SiCss,
  SiJavascript,
  SiNextdotjs,
  SiNpm,
  SiPnpm,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";
import {
  VscFile,
  VscFileCode,
  VscFolderOpened,
  VscJson,
  VscMarkdown,
  VscTerminalPowershell,
} from "react-icons/vsc";

import { CopyButton } from "@/components/copy-button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  description: string;
  badge?: string;
  action?: React.ReactNode;
};

function PageHeader({
  eyebrow,
  title,
  description,
  badge,
  action,
}: PageHeaderProps) {
  return (
    <header className="grid w-full min-w-0 max-w-4xl gap-6 border-b border-border pb-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
      <div className="flex min-w-0 flex-col gap-4">
        {eyebrow ? (
          <div className="flex items-center gap-2">
            <span className="size-1.5 bg-muted-foreground" aria-hidden="true" />
            <p className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {eyebrow}
            </p>
          </div>
        ) : null}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="docs-page-title min-w-0 max-w-full text-balance break-words font-semibold text-foreground">
              {title}
            </h1>
            {badge ? (
              <Badge variant="outline" className={getPageBadgeClassName(badge)}>
                {getPageBadgeLabel(badge)}
              </Badge>
            ) : null}
          </div>
          <p className="max-w-2xl text-pretty text-base leading-7 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {action ? (
        <div className="flex shrink-0 flex-wrap gap-2 lg:justify-end lg:pt-7">
          {action}
        </div>
      ) : null}
    </header>
  );
}

function getPageBadgeLabel(value: string) {
  return value.toLowerCase() === "beta" ? "Beta" : value;
}

function getPageBadgeClassName(value: string) {
  if (value.toLowerCase() === "beta") {
    return "rounded-md border-border bg-muted px-2 text-xs text-muted-foreground";
  }

  return "rounded-none border-border bg-muted font-mono text-muted-foreground";
}

function Section({
  id,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const sectionId = id ?? toAnchorId(title);

  return (
    <section
      id={sectionId}
      className={cn(
        "flex scroll-mt-24 flex-col gap-4 border-t border-border pt-6 first:border-t-0 first:pt-0",
        className
      )}
    >
      <div className="flex max-w-3xl flex-col gap-2">
        <h2 className="text-balance text-xl font-medium tracking-normal text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="text-pretty text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

type CodeBlockProps = {
  code?: string;
  children?: string;
  filename?: string;
  lang?: string;
  className?: string;
  showCopy?: boolean;
  showLineNumbers?: boolean;
  compact?: boolean;
};

async function CodeBlock({
  code,
  children,
  filename,
  lang = "tsx",
  className,
  showCopy = true,
  showLineNumbers = true,
  compact = false,
}: CodeBlockProps) {
  const source = (code ?? children ?? "").trim();
  const html = await codeToHtml(source, {
    lang,
    theme: "github-light-default",
  });

  return (
    <div
      data-slot="docs-code-block"
      className={cn(
        "relative w-full min-w-0 overflow-hidden border border-border bg-background text-sm",
        className
      )}
    >
      {filename ? (
        <div className="flex min-h-10 items-center gap-2 border-b border-border px-4 pr-12">
          <CodeFileIcon filename={filename} lang={lang} />
          <div className="min-w-0 truncate font-mono text-xs text-muted-foreground">
            {filename ?? lang}
          </div>
        </div>
      ) : null}

      {showCopy ? (
        <CopyButton
          value={source}
          label="Copy code"
          iconOnly
          className={cn(
            "absolute right-3 z-10 rounded-none bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
            filename ? "top-1" : "top-2.5"
          )}
        />
      ) : null}

      <div className="docs-code-scroll max-h-[420px] max-w-full overflow-auto">
        {showCopy ? (
          <span className="sr-only">Copy code is available in the top right.</span>
        ) : null}
        <div
          className="docs-code min-w-max"
          data-line-numbers={showLineNumbers ? "true" : "false"}
          data-compact={compact ? "true" : undefined}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}

function CodeFileIcon({
  filename,
  lang,
}: {
  filename?: string;
  lang?: string;
}) {
  const name = `${filename ?? ""} ${lang ?? ""}`.toLowerCase();
  const className = "size-3.5 shrink-0 text-muted-foreground";
  const Icon =
    name.includes("pnpm")
      ? SiPnpm
      : name.includes("npm")
        ? SiNpm
        : name.includes("powershell") || name.includes("ps1")
          ? VscTerminalPowershell
          : name.endsWith(".tsx") || name.includes("tsx")
            ? SiReact
            : name.endsWith(".ts") || name.includes("typescript")
              ? SiTypescript
              : name.endsWith(".js") || name.includes("javascript")
                ? SiJavascript
                : name.endsWith(".css") || name.includes("css")
                  ? SiCss
                  : name.includes("tailwind")
                    ? SiTailwindcss
                    : name.includes("next")
                      ? SiNextdotjs
                      : name.endsWith(".json") || name.includes("json")
                        ? VscJson
                        : name.endsWith(".md") || name.includes("markdown")
                          ? VscMarkdown
                          : VscFileCode;

  return <Icon className={className} aria-hidden="true" />;
}

type FileTreeItem = {
  name: string;
  children?: FileTreeItem[];
};

function FileTree({
  items,
  className,
}: {
  items: FileTreeItem[];
  className?: string;
}) {
  return (
    <div
      data-slot="docs-file-tree"
      className={cn(
        "border border-border bg-background p-4 font-mono text-sm text-foreground",
        className
      )}
    >
      <FileTreeItems items={items} />
    </div>
  );
}

function FileTreeItems({
  items,
  level = 0,
}: {
  items: FileTreeItem[];
  level?: number;
}) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => {
        const hasChildren = Boolean(item.children?.length);
        const Icon = hasChildren ? VscFolderOpened : getTreeFileIcon(item.name);

        return (
          <li key={`${level}-${item.name}`}>
            <div
              className="flex min-h-7 items-center gap-2 text-foreground"
              style={{ paddingLeft: `${level * 1.25}rem` }}
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span>{item.name}</span>
            </div>
            {item.children ? (
              <div className="ml-2 border-l border-border pl-1">
                <FileTreeItems items={item.children} level={level + 1} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function getTreeFileIcon(name: string) {
  const lowerName = name.toLowerCase();

  if (lowerName.endsWith(".json")) {
    return VscJson;
  }

  if (lowerName.endsWith(".md") || lowerName.endsWith(".mdx")) {
    return VscMarkdown;
  }

  if (lowerName.endsWith(".ts") || lowerName.endsWith(".tsx")) {
    return VscFileCode;
  }

  return VscFile;
}

function InfoGrid({
  items,
}: {
  items: Array<{ label: string; value: string; help?: string }>;
}) {
  return (
    <dl className="grid overflow-hidden border border-border bg-background sm:grid-cols-3">
      {items.map((item, index) => (
        <div
          key={item.label}
          className={cn(
            "min-w-0 bg-muted p-4",
            index > 0 && "border-t border-border sm:border-l sm:border-t-0"
          )}
        >
          <dt className="text-xs font-medium text-muted-foreground">
            {item.label}
          </dt>
          <dd className="mt-2 text-sm font-medium text-foreground">
            {item.value}
          </dd>
          {item.help ? (
            <dd className="mt-1 text-xs leading-5 text-muted-foreground">
              {item.help}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

function toAnchorId(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export { CodeBlock, FileTree, InfoGrid, PageHeader, Section };
export type { FileTreeItem };
