import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

describe("ClassPilot app", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("signs in and displays the authenticated institute dashboard", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/auth/login")) {
        return new Response(JSON.stringify({
          access_token: "signed-test-token",
          token_type: "bearer",
          expires_in: 3600,
          user: { id: "user-1", institute_id: "institute-1", full_name: "Ananya Rao", email: "ananya@example.in", role: "owner" },
        }), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({
        institute_name: "North Star Academy",
        institute_slug: "north-star-academy-1234abcd",
        user_name: "Ananya Rao",
        user_role: "owner",
        students: 0,
        classes_today: 0,
        attendance_rate: 0,
      }), { status: 200, headers: { "Content-Type": "application/json" } });
    });
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<App />);

    fireEvent.change(screen.getByLabelText("Work email"), { target: { value: "ananya@example.in" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "SecurePilot2026" } });
    fireEvent.click(screen.getByRole("button", { name: "Sign in to workspace" }));

    expect(await screen.findAllByText("North Star Academy")).toHaveLength(2);
    expect(screen.getByText("Your institute, in sync.")).toBeInTheDocument();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(sessionStorage.getItem("classpilot.access_token")).toBe("signed-test-token");
    expect(container.querySelector("aside")).toBeInTheDocument();
  });

  it("offers owner registration from the sign-in screen", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Create an institute" }));

    expect(screen.getByRole("heading", { name: "Set up your institute" })).toBeInTheDocument();
    expect(screen.getByLabelText("Your name")).toBeInTheDocument();
    expect(screen.getByLabelText("Institute name")).toBeInTheDocument();
  });
});

