import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StepperHomeDemo } from "@/components/stepper-home-demo";

describe("Landing demo", () => {
  it("retains draft and discards a pending check after Back", async () => {
    const user = userEvent.setup();
    let resolve: (allowed: boolean) => void = () => {};
    const check = vi.fn(() => new Promise<boolean>(done => { resolve = done; }));
    render(<StepperHomeDemo check={check} />);
    const next = screen.getByRole("button", { name: /Continue|Checking/ });
    const back = screen.getByRole("button", { name: "Back" });
    await user.clear(screen.getByLabelText("Workspace name"));
    await user.type(screen.getByLabelText("Workspace name"), "Soma");
    await user.selectOptions(screen.getByLabelText("Workspace type"), "Team");
    await user.click(next);
    await screen.findByRole("heading", { name: "Make it yours" });
    await user.click(screen.getByRole("checkbox"));
    await user.click(next);
    expect(next).toHaveAttribute("aria-busy", "true");
    await user.click(back);
    await act(async () => { resolve(true); });
    expect(screen.getByLabelText("Workspace name")).toHaveValue("Soma");
    expect(screen.getByLabelText("Workspace type")).toHaveValue("Team");
    await user.click(next);
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    await user.click(next);
    await act(async () => { resolve(true); });
    expect(screen.getByRole("heading", { name: "Review your setup" })).toBeVisible();
    expect(screen.getByText("Soma")).toBeVisible();
    expect(screen.getByText("Team", { exact: true })).toBeVisible();
    expect(screen.getByText("Off")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Create workspace" }));
    expect(screen.getByRole("status")).toHaveTextContent("Workspace created in this demo.");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("Workspace name")).toHaveValue("Studio");
  });

  it("blocks an empty workspace name before continuing", async () => {
    const user = userEvent.setup();
    render(<StepperHomeDemo />);
    await user.clear(screen.getByLabelText("Workspace name"));
    await user.click(screen.getByRole("button", { name: /Continue/ }));
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a workspace name.");
    expect(screen.getByLabelText("Workspace name")).toHaveAttribute("aria-invalid", "true");
  });

  it("changes the presentation without resetting a pending request or draft", async () => {
    const user = userEvent.setup();
    let resolve: (allowed: boolean) => void = () => {};
    const check = vi.fn(() => new Promise<boolean>(done => { resolve = done; }));
    const { container } = render(<StepperHomeDemo check={check} />);
    await user.clear(screen.getByLabelText("Workspace name"));
    await user.type(screen.getByLabelText("Workspace name"), "Studio 02");
    await user.click(screen.getByRole("button", { name: /Continue|Checking/ }));
    await user.click(screen.getByRole("button", { name: /Continue|Checking/ }));
    await user.click(screen.getByRole("radio", { name: "Meter" }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(container.querySelector('[data-slot="stepper-list"]')).toBeNull();
    expect(screen.getByRole("button", { name: /Continue|Checking/ })).toHaveAttribute("aria-busy", "true");
    await act(async () => { resolve(true); });
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "3");
    expect(screen.getByText("Studio 02")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "Outline" }));
    expect(screen.getByText("Review", { exact: true }).closest("li")).toHaveAttribute("aria-current", "step");
    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("radio", { name: "Steps" }));
    expect(screen.getByRole("button", { name: /Preferences/ })).toHaveAttribute("aria-current", "step");
  });

  it("does not let future progress controls bypass the guarded flow", async () => {
    const user = userEvent.setup();
    render(<StepperHomeDemo />);
    const current = screen.getByRole("button", { name: /Details/ });
    current.focus();
    expect(screen.getByRole("button", { name: /Preferences/ })).toBeDisabled();
    await user.keyboard("{ArrowRight}");
    expect(current).toHaveFocus();
    expect(screen.getByLabelText("Workspace name")).toBeVisible();
  });
});
