import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { StepperHome } from "@/components/stepper-home";
import { controlledSnippet } from "@/lib/docs";
import { absoluteUrl, siteConfig } from "@/lib/site";

vi.mock("@/components/stepper-home-demo", () => ({
  StepperHomeDemo: () => <div>Live specimen</div>,
}));

describe("Landing installation", () => {
  it("copies the published registry command and the usage example separately", async () => {
    const user = userEvent.setup();
    render(<StepperHome />);

    await user.click(screen.getByRole("button", { name: "Copy install command" }));
    expect(await navigator.clipboard.readText()).toBe(
      `npx shadcn@latest add ${absoluteUrl(siteConfig.registryItem)}`,
    );

    await user.click(screen.getByRole("button", { name: "Copy example" }));
    expect(await navigator.clipboard.readText()).toBe(controlledSnippet);
  });

  it("keeps the hero's installation link and exposes direct footer navigation", () => {
    render(<StepperHome />);
    expect(screen.getByRole("link", { name: "Get started" })).toHaveAttribute(
      "href",
      "#installation",
    );
    expect(screen.getByRole("heading", { name: "Install" }).closest("section")).toHaveAttribute(
      "id",
      "installation",
    );

    const footer = within(screen.getByRole("navigation", { name: "Footer navigation" }));
    expect(footer.getByRole("link", { name: "Changelog" })).toHaveAttribute(
      "href",
      "/docs/changelog",
    );
    expect(footer.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      siteConfig.repository,
    );
  });
});
