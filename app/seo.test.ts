import { describe, expect, it, vi } from "vitest";
import { absoluteUrl, registryUrl } from "@/lib/site";
import { registryInstallCommands } from "@/lib/docs";
import robots from "./robots";
import sitemap from "./sitemap";

vi.mock("@/lib/source", () => ({
  source: { getPages: () => [{ url: "/docs" }, { url: "/docs/installation" }] },
}));

describe("release discovery", () => {
  it("advertises only canonical public routes", () => {
    expect(sitemap().map(({ url }) => url)).toEqual(
      ["/", "/docs", "/docs/installation", "/blocks/subscription-checkout"].map(absoluteUrl)
    );
    expect(robots().sitemap).toBe(absoluteUrl("/sitemap.xml"));
  });

  it("uses the canonical registry URL without requiring namespace configuration", () => {
    for (const command of Object.values(registryInstallCommands)) {
      expect(command).toContain(registryUrl("/stepper.json"));
      expect(command).not.toContain("@stepper/stepper");
    }
  });
});
