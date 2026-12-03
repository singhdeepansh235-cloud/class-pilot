import { useEffect, useState } from "react";
import AuthPage from "./components/AuthPage";
import DashboardPage from "./components/DashboardPage";
import type { DashboardSummary, SessionData } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";
const SESSION_KEY = "classpilot.access_token";

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(SESSION_KEY));
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [dashboardError, setDashboardError] = useState("");

  useEffect(() => {
    if (!token) {
      setSummary(null);
      setLoading(false);
      return;
    }

    let current = true;
    setLoading(true);
    fetch(`${API_BASE}/dashboard/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (response) => {
        if (!response.ok) {
          if (response.status === 401) throw new Error("Your session has expired. Please sign in again.");
          throw new Error("We couldn’t load your dashboard. Please try again.");
        }
        return (await response.json()) as DashboardSummary;
      })
      .then((data) => {
        if (current) {
          setSummary(data);
          setDashboardError("");
        }
      })
      .catch((error: unknown) => {
        if (current) {
          setDashboardError(error instanceof Error ? error.message : "Unable to reach ClassPilot.");
          if (error instanceof Error && error.message.startsWith("Your session has expired")) {
            sessionStorage.removeItem(SESSION_KEY);
            setToken(null);
          }
        }
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => {
      current = false;
    };
  }, [token]);

  async function authenticate(mode: "login" | "register", payload: Record<string, string>) {
    const response = await fetch(`${API_BASE}/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as SessionData | { detail?: string };
    if (!response.ok || !("access_token" in data)) {
      const detail = "detail" in data ? data.detail : undefined;
      throw new Error(detail ?? "We couldn’t sign you in. Please try again.");
    }
    sessionStorage.setItem(SESSION_KEY, data.access_token);
    setDashboardError("");
    setToken(data.access_token);
  }

  function signOut() {
    sessionStorage.removeItem(SESSION_KEY);
    setToken(null);
    setSummary(null);
    setDashboardError("");
  }

  if (!token) return <AuthPage onAuthenticate={authenticate} />;
  if (loading) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Loading your workspace…</div>;
  if (!summary) {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas p-6">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-amber-700">!</div>
          <h1 className="text-xl font-semibold text-ink">We couldn’t open your workspace</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">{dashboardError || "Please check your connection and try again."}</p>
          <button onClick={signOut} className="mt-6 rounded-xl bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-ink">Back to sign in</button>
        </div>
      </div>
    );
  }
  return <DashboardPage summary={summary} onSignOut={signOut} />;
}

