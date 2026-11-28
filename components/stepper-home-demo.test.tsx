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
    const next = screen.getByRole("button", { name: "Continue" });
    const back = screen.getByRole("button", { name: "Back" });
    await user.clear(screen.getByLabelText("Workspace name"));
    await user.type(screen.getByLabelText("Workspace name"), "Soma");
    await user.click(next);
    await screen.findByRole("heading", { name: "Make it yours" });
    await user.click(screen.getByRole("checkbox"));
    await user.click(next);
    expect(next).toHaveAttribute("aria-busy", "true");
    await user.click(back);
    await act(async () => { resolve(true); });
    expect(screen.getByLabelText("Workspace name")).toHaveValue("Soma");
    await user.click(next);
    expect(screen.getByRole("checkbox")).not.toBeChecked();
    await user.click(next);
    await act(async () => { resolve(true); });
    expect(screen.getByRole("heading", { name: "Review your setup" })).toBeVisible();
    expect(screen.getByText("Soma")).toBeVisible();
    expect(screen.getByText("Off")).toBeVisible();
    expect(next).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getByLabelText("Workspace name")).toHaveValue("Studio");
  });

  it("allows keyboard focus without selecting a different step", async () => {
    const user = userEvent.setup();
    render(<StepperHomeDemo />);
    const current = screen.getByRole("button", { name: /Details/ });
    current.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: /Preferences/ })).toHaveFocus();
    expect(screen.getByLabelText("Workspace name")).toBeVisible();
  });
});
