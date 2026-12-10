import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HarborLearnApp } from "@/components/HarborLearnApp";

describe("HarborLearnApp private personal flow, Games tab, & Level 1 start", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-font-scale");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("shows isolated AuthGate, starts at Level 1, navigates to Games tab, and enters Educator Mode", async () => {
    render(<HarborLearnApp skipSplash />);

    expect(screen.queryByText(/Maya Patel/i)).not.toBeInTheDocument();

    const nameInput = await screen.findByLabelText(/Your Name/i);
    fireEvent.change(nameInput, { target: { value: "Alex Rivera" } });
    fireEvent.click(screen.getByRole("button", { name: /Start at Level 1/i }));

    expect(await screen.findByText(/Learn at/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Complete Level 1 to unlock/i)
    ).toBeInTheDocument();

    // Navigate to dedicated Games tab
    fireEvent.click(screen.getAllByRole("button", { name: /^Games$/i })[0]);
    expect(await screen.findByText("Emotion Match")).toBeInTheDocument();
    expect(screen.getByText("Calm Bubbles")).toBeInTheDocument();

    // Open Comfort Drawer and toggle High Contrast
    fireEvent.click(
      screen.getByRole("button", {
        name: /Open Comfort, Voice, and Educator Drawer/i,
      })
    );
    fireEvent.click(screen.getByRole("button", { name: /High Contrast/i }));
    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe(
        "high-contrast"
      );
    });

    // Enter Educator Mode via PIN 1234
    fireEvent.click(
      screen.getByRole("button", { name: /Educator & Parent Mode/i })
    );
    fireEvent.change(screen.getByLabelText(/Enter Educator PIN/i), {
      target: { value: "1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Unlock/i }));

    expect(
      await screen.findByText(/Educator & Parent Console \(Private Account\)/i)
    ).toBeInTheDocument();
  }, 15000);

  it("displays the animated Liquid-Flow loading screen and enters AuthGate cleanly", async () => {
    render(<HarborLearnApp />);
    expect(
      screen.getByRole("status", {
        name: /Preparing your calm learning workspace/i,
      })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Enter Studio/i }));
    expect(await screen.findByText(/Personal/i)).toBeInTheDocument();
  });
});
