"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { apiFetch } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import type { Project, User } from "@/lib/types";

export default function ProjectsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [billingRate, setBillingRate] = useState("");

  const fetchData = async () => {
    try {
      const me = await apiFetch<User>("/auth/me");
      setUser(me);
      const data = await apiFetch<Project[]>("/projects");
      setProjects(data);
    } catch (err) {
      clearToken();
      router.replace("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    fetchData();
  }, [router]);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const payload = {
        name,
        description: description || undefined,
        billing_rate: Number(billingRate),
      };
      const created = await apiFetch<Project>("/projects", {
        method: "POST",
        body: payload,
      });
      setProjects((prev) => [created, ...prev]);
      setName("");
      setDescription("");
      setBillingRate("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    }
  };

  const handleLogout = () => {
    clearToken();
    router.replace("/login");
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="section-title">Projects</div>
          <div className="label">Manage projects and time logs.</div>
        </div>
        <button className="btn secondary" onClick={handleLogout}>
          Log out
        </button>
      </div>

      {user?.role === "ADMIN" && (
        <form className="card stack" onSubmit={handleCreate}>
          <div className="section-title">Create project</div>
          <div className="stack">
            <label className="label" htmlFor="project-name">
              Name
            </label>
            <input
              id="project-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div className="stack">
            <label className="label" htmlFor="project-description">
              Description
            </label>
            <textarea
              id="project-description"
              className="input"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
            />
          </div>
          <div className="stack">
            <label className="label" htmlFor="project-rate">
              Billing rate (per hour)
            </label>
            <input
              id="project-rate"
              className="input"
              type="number"
              min="1"
              value={billingRate}
              onChange={(event) => setBillingRate(event.target.value)}
              required
            />
          </div>
          {error && <div className="label" style={{ color: "var(--danger)" }}>{error}</div>}
          <button className="btn" type="submit">
            Create
          </button>
        </form>
      )}

      <div className="stack">
        {projects.map((project) => (
          <Link
            key={project.id}
            className="card stack"
            href={`/projects/${project.id}`}
          >
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div className="section-title">{project.name}</div>
              <span className="label">{project.status}</span>
            </div>
            {project.description && (
              <div className="label">{project.description}</div>
            )}
            <div className="label">Rate: {project.billing_rate} / hour</div>
          </Link>
        ))}
        {projects.length === 0 && (
          <div className="card">No projects yet.</div>
        )}
      </div>
    </div>
  );
}
