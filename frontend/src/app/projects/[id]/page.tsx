"use client";

import { useEffect, useMemo, useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { apiFetch } from "@/lib/api";
import { clearToken, getToken } from "@/lib/auth";
import type { BillingSummary, Project, TimeLog, User } from "@/lib/types";

type StatusKey = "TODO" | "IN_PROGRESS" | "DONE";

const STATUS_LABELS: Record<StatusKey, string> = {
  TODO: "Todo",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

export default function ProjectDetailPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = Number(params.id);

  const [project, setProject] = useState<Project | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [summary, setSummary] = useState<BillingSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [projectError, setProjectError] = useState("");
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    billing_rate: "",
    status: "ACTIVE",
  });

  const [formState, setFormState] = useState({
    id: 0,
    hours: "",
    notes: "",
    log_date: "",
    status: "TODO" as StatusKey,
  });

  const groupedLogs = useMemo(() => {
    const groups: Record<StatusKey, TimeLog[]> = {
      TODO: [],
      IN_PROGRESS: [],
      DONE: [],
    };
    logs.forEach((log) => {
      groups[log.status].push(log);
    });
    return groups;
  }, [logs]);

  const loadData = async () => {
    try {
      const [me, projectData, logData, summaryData] = await Promise.all([
        apiFetch<User>("/auth/me"),
        apiFetch<Project>(`/projects/${projectId}`),
        apiFetch<TimeLog[]>(`/time-logs?project_id=${projectId}`),
        apiFetch<BillingSummary>(`/projects/${projectId}/billing-summary`),
      ]);
      setUser(me);
      setProject(projectData);
      setLogs(logData);
      setSummary(summaryData);
      setProjectForm({
        name: projectData.name,
        description: projectData.description || "",
        billing_rate: String(projectData.billing_rate),
        status: projectData.status,
      });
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
    if (!Number.isNaN(projectId)) {
      loadData();
    }
  }, [router, projectId]);

  const refreshSummary = async () => {
    const data = await apiFetch<BillingSummary>(
      `/projects/${projectId}/billing-summary`
    );
    setSummary(data);
  };

  const resetForm = () => {
    setFormState({ id: 0, hours: "", notes: "", log_date: "", status: "TODO" });
  };

  const handleProjectUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    setProjectError("");
    try {
      const updated = await apiFetch<Project>(`/projects/${projectId}`, {
        method: "PATCH",
        body: {
          name: projectForm.name,
          description: projectForm.description || undefined,
          billing_rate: Number(projectForm.billing_rate),
          status: projectForm.status,
        },
      });
      setProject(updated);
    } catch (err) {
      setProjectError(
        err instanceof Error ? err.message : "Failed to update project"
      );
    }
  };

  const handleArchive = async () => {
    setProjectError("");
    try {
      await apiFetch<Project>(`/projects/${projectId}`, { method: "DELETE" });
      router.replace("/projects");
    } catch (err) {
      setProjectError(
        err instanceof Error ? err.message : "Failed to archive project"
      );
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      if (formState.id) {
        const updated = await apiFetch<TimeLog>(`/time-logs/${formState.id}`, {
          method: "PATCH",
          body: {
            hours: Number(formState.hours),
            notes: formState.notes || undefined,
            log_date: formState.log_date,
            status: formState.status,
          },
        });
        setLogs((prev) => prev.map((log) => (log.id === updated.id ? updated : log)));
      } else {
        const created = await apiFetch<TimeLog>("/time-logs", {
          method: "POST",
          body: {
            project_id: projectId,
            hours: Number(formState.hours),
            notes: formState.notes || undefined,
            log_date: formState.log_date,
            status: formState.status,
          },
        });
        setLogs((prev) => [created, ...prev]);
      }
      resetForm();
      await refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save log");
    }
  };

  const handleEdit = (log: TimeLog) => {
    setFormState({
      id: log.id,
      hours: String(log.hours),
      notes: log.notes ?? "",
      log_date: log.log_date,
      status: log.status,
    });
  };

  const handleDelete = async (id: number) => {
    setError("");
    try {
      await apiFetch(`/time-logs/${id}`, { method: "DELETE" });
      setLogs((prev) => prev.filter((log) => log.id !== id));
      await refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete log");
    }
  };

  const handleDragEnd = async (result: DropResult) => {
    if (!result.destination) return;
    const destination = result.destination.droppableId as StatusKey;
    const source = result.source.droppableId as StatusKey;
    if (destination === source) return;

    const logId = Number(result.draggableId);
    const log = logs.find((item) => item.id === logId);
    if (!log) return;

    const updated = await apiFetch<TimeLog>(`/time-logs/${logId}/status`, {
      method: "PATCH",
      body: { status: destination },
    });
    setLogs((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!project) {
    return <div className="container">Project not found.</div>;
  }

  return (
    <div className="container stack">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="section-title">{project.name}</div>
          <div className="label">{project.description || "No description"}</div>
        </div>
        <Link className="btn secondary" href="/projects">
          Back to projects
        </Link>
      </div>

      {user?.role === "ADMIN" && (
        <div className="card stack">
          <div className="section-title">Edit project</div>
          <form className="stack" onSubmit={handleProjectUpdate}>
            <div className="stack">
              <label className="label" htmlFor="project-name">
                Name
              </label>
              <input
                id="project-name"
                className="input"
                value={projectForm.name}
                onChange={(event) =>
                  setProjectForm((prev) => ({ ...prev, name: event.target.value }))
                }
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
                value={projectForm.description}
                onChange={(event) =>
                  setProjectForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
                rows={3}
              />
            </div>
            <div className="row">
              <div className="stack" style={{ flex: 1 }}>
                <label className="label" htmlFor="project-rate">
                  Billing rate (per hour)
                </label>
                <input
                  id="project-rate"
                  className="input"
                  type="number"
                  min="1"
                  value={projectForm.billing_rate}
                  onChange={(event) =>
                    setProjectForm((prev) => ({
                      ...prev,
                      billing_rate: event.target.value,
                    }))
                  }
                  required
                />
              </div>
              <div className="stack" style={{ flex: 1 }}>
                <label className="label" htmlFor="project-status">
                  Status
                </label>
                <select
                  id="project-status"
                  className="input"
                  value={projectForm.status}
                  onChange={(event) =>
                    setProjectForm((prev) => ({
                      ...prev,
                      status: event.target.value,
                    }))
                  }
                >
                  <option value="ACTIVE">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
            </div>
            {projectError && (
              <div className="label" style={{ color: "var(--danger)" }}>
                {projectError}
              </div>
            )}
            <div className="row">
              <button className="btn" type="submit">
                Save project
              </button>
              <button className="btn danger" type="button" onClick={handleArchive}>
                Archive project
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card stack">
        <div className="section-title">Add / edit time log</div>
        <form className="stack" onSubmit={handleSubmit}>
          <div className="row">
            <div className="stack" style={{ flex: 1 }}>
              <label className="label" htmlFor="hours">
                Hours
              </label>
              <input
                id="hours"
                className="input"
                type="number"
                min="0.25"
                step="0.25"
                value={formState.hours}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, hours: event.target.value }))
                }
                required
              />
            </div>
            <div className="stack" style={{ flex: 1 }}>
              <label className="label" htmlFor="log-date">
                Log date
              </label>
              <input
                id="log-date"
                className="input"
                type="date"
                value={formState.log_date}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, log_date: event.target.value }))
                }
                required
              />
            </div>
            <div className="stack" style={{ flex: 1 }}>
              <label className="label" htmlFor="status">
                Status
              </label>
              <select
                id="status"
                className="input"
                value={formState.status}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    status: event.target.value as StatusKey,
                  }))
                }
              >
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="stack">
            <label className="label" htmlFor="notes">
              Notes
            </label>
            <textarea
              id="notes"
              className="input"
              rows={3}
              value={formState.notes}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, notes: event.target.value }))
              }
            />
          </div>
          {error && <div className="label" style={{ color: "var(--danger)" }}>{error}</div>}
          <div className="row">
            <button className="btn" type="submit">
              {formState.id ? "Update log" : "Add log"}
            </button>
            {formState.id ? (
              <button className="btn secondary" type="button" onClick={resetForm}>
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </div>

      <div className="card stack">
        <div className="section-title">Kanban board</div>
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="row" style={{ alignItems: "flex-start" }}>
            {(Object.keys(STATUS_LABELS) as StatusKey[]).map((status) => (
              <Droppable key={status} droppableId={status}>
                {(dropProvided) => (
                  <div
                    ref={dropProvided.innerRef}
                    {...dropProvided.droppableProps}
                    className="card"
                    style={{ width: "100%", minHeight: 200 }}
                  >
                    <div className="section-title" style={{ marginBottom: 12 }}>
                      {STATUS_LABELS[status]}
                    </div>
                    <div className="stack">
                      {groupedLogs[status].map((log, index) => (
                        <Draggable
                          key={log.id}
                          draggableId={String(log.id)}
                          index={index}
                        >
                          {(dragProvided) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              className="card"
                            >
                              <div className="row" style={{ justifyContent: "space-between" }}>
                                <div className="section-title" style={{ fontSize: 16 }}>
                                  {log.hours}h
                                </div>
                                <span className="label">{log.user.name}</span>
                              </div>
                              <div className="label">{log.log_date}</div>
                              {log.notes && <div className="label">{log.notes}</div>}
                              <div className="row" style={{ marginTop: 8 }}>
                                <button
                                  className="btn secondary"
                                  onClick={() => handleEdit(log)}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn danger"
                                  onClick={() => handleDelete(log.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {dropProvided.placeholder}
                    </div>
                  </div>
                )}
              </Droppable>
            ))}
          </div>
        </DragDropContext>
      </div>

      <div className="card stack">
        <div className="section-title">Billing summary</div>
        {summary ? (
          <div className="stack">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>Total hours</div>
              <div>{summary.total_hours}</div>
            </div>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div>Total amount</div>
              <div>{summary.total_amount}</div>
            </div>
            <div className="stack">
              <div className="label">Hours by user</div>
              {summary.hours_by_user.map((entry) => (
                <div key={entry.user_id} className="row" style={{ justifyContent: "space-between" }}>
                  <div>{entry.name}</div>
                  <div>{entry.hours}</div>
                </div>
              ))}
            </div>
            <div className="stack">
              <div className="label">Hours by date</div>
              {summary.hours_by_date.map((entry) => (
                <div key={entry.date} className="row" style={{ justifyContent: "space-between" }}>
                  <div>{entry.date}</div>
                  <div>{entry.hours}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>No summary available.</div>
        )}
      </div>
    </div>
  );
}
