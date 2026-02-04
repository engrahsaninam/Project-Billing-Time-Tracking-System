"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { getToken, setToken } from "@/lib/auth";
import type { User } from "@/lib/types";

type AuthResponse = { token: string; user: User };

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (getToken()) {
      router.replace("/projects");
    }
  }, [router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload =
        mode === "signup"
          ? { name, email, password }
          : { email, password };
      const data = await apiFetch<AuthResponse>(
        mode === "signup" ? "/auth/signup" : "/auth/login",
        { method: "POST", body: payload, token: null }
      );
      setToken(data.token);
      router.replace("/projects");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <div className="card stack">
        <div>
          <div className="section-title">
            {mode === "login" ? "Log in" : "Create account"}
          </div>
          <div className="label">Use your credentials to access projects.</div>
        </div>
        <form className="stack" onSubmit={handleSubmit}>
          {mode === "signup" && (
            <div className="stack">
              <label className="label" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                className="input"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          )}
          <div className="stack">
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="stack">
            <label className="label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error && (
            <div className="label" style={{ color: "var(--danger)" }}>
              {error}
            </div>
          )}
          <button className="btn" type="submit" disabled={loading}>
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Log in"
                : "Sign up"}
          </button>
        </form>
        <button
          className="btn secondary"
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login"
            ? "Need an account? Sign up"
            : "Have an account? Log in"}
        </button>
      </div>
    </div>
  );
}
