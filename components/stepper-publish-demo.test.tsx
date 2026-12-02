import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { StepperPublishDemo } from "@/components/stepper-publish-demo";

describe("progress-independent publication demo", () => {
  it("skips checking for private access and preserves the draft when editing", async () => {
    const user = userEvent.setup();
    const { container } = render(<StepperPublishDemo />);
    expect(container.querySelector('[data-slot="stepper-list"]')).toBeNull();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    const domain = screen.getByLabelText("Domain");
    await user.clear(domain);
    await user.type(domain, "work.example.com");
    await user.click(screen.getByRole("radio", { name: "Private" }));
    await user.click(screen.getByRole("button", { name: "Prepare publication" }));
    expect(screen.getByRole("heading", { name: "Looks good to go." })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit settings" }));
    expect(screen.getByLabelText("Domain")).toHaveValue("work.example.com");
    expect(screen.getByRole("radio", { name: "Private" })).toBeChecked();
  });

  it("requires approval and completes the simulated public flow", async () => {
    const user = userEvent.setup();
    render(<StepperPublishDemo />);
    await user.click(screen.getByRole("button", { name: "Prepare publication" }));
    expect(screen.getByRole("heading", { name: "Checking your domain." })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("heading", { name: "Looks good to go." })).toBeInTheDocument(), { timeout: 4000 });
    await user.click(screen.getByRole("button", { name: /Approve & publish/ }));
    expect(screen.getByText("Demo only. No website was actually published.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByLabelText("Domain")).toHaveValue("studio.example.com");
  }, 10000);

  it("does not advance after the assistant is interrupted", async () => {
    const user = userEvent.setup();
    render(<StepperPublishDemo />);
    await user.click(screen.getByRole("button", { name: "Prepare publication" }));
    await user.click(screen.getByRole("button", { name: "Interrupt and edit" }));
    await new Promise((resolve) => setTimeout(resolve, 2000));
    expect(screen.getByRole("heading", { name: "Make it public." })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Approve & publish/ })).not.toBeInTheDocument();
  }, 10000);

  it("blocks invalid domains", async () => {
    const user = userEvent.setup();
    render(<StepperPublishDemo />);
    await user.clear(screen.getByLabelText("Domain"));
    await user.type(screen.getByLabelText("Domain"), "invalid");
    await user.click(screen.getByRole("button", { name: "Prepare publication" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Use a subdomain of example.com.");
  });
});
