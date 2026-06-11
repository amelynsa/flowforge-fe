"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../lib/api";

// =========================
// TYPES
// =========================
interface StepRun {
  id: number;
  step: string;
  status: string;
  log: string;
  created_at: string;
}

interface RunDetail {
  id: number;
  status: string;
  started_at: string;
  finished_at: string | null;
  workflow?: { id: number; name: string };
  steps: StepRun[];
}

// =========================
// RUN DETAIL PAGE
// =========================
export default function RunDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [run, setRun] = useState<RunDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    api
      .get(`/workflows/runs/${id}`)
      .then((res) => setRun(res.data))
      .catch((err) => {
        console.error("Fetch run error:", err);
        setRun(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const toggle = (stepId: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  };

  // Parse log JSON with fallback to plain text
  const parseLog = (log: string) => {
    try {
      return JSON.parse(log);
    } catch {
      return { message: log, level: "info" };
    }
  };

  // =========================
  // LOADING / EMPTY
  // =========================
  if (loading) {
    return (
      <div style={{ padding: 40, color: "#64748b" }}>
        Loading run details...
      </div>
    );
  }

  if (!run) {
    return (
      <div style={{ padding: 40, color: "#ef4444" }}>Run not found.</div>
    );
  }

  const duration =
    run.finished_at && run.started_at
      ? Math.round(
          (new Date(run.finished_at).getTime() -
            new Date(run.started_at).getTime()) /
            1000
        )
      : null;

  // =========================
  // RENDER
  // =========================
  return (
    <div style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* HEADER */}
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 20,
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>
              {run.workflow?.name ?? "Unknown Workflow"}
            </h1>
            <p style={{ color: "#64748b", marginTop: 4, fontSize: 13 }}>
              Run #{run.id}
            </p>
          </div>

          <StatusBadge status={run.status} />
        </div>

        {/* META */}
        <div
          style={{
            marginTop: 16,
            display: "flex",
            gap: 24,
            fontSize: 13,
            color: "#475569",
          }}
        >
          <div>
            <span style={{ color: "#94a3b8" }}>Started:</span>{" "}
            {new Date(run.started_at).toLocaleString()}
          </div>
          {run.finished_at && (
            <div>
              <span style={{ color: "#94a3b8" }}>Finished:</span>{" "}
              {new Date(run.finished_at).toLocaleString()}
            </div>
          )}
          {duration !== null && (
            <div>
              <span style={{ color: "#94a3b8" }}>Duration:</span> {duration}s
            </div>
          )}
        </div>

        <button
          onClick={() => router.push("/runs")}
          style={{
            marginTop: 16,
            padding: "8px 14px",
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          ← Back to Runs
        </button>
      </div>

      {/* STEP LOGS */}
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 20,
        }}
      >
        <h3 style={{ marginTop: 0, fontSize: 16 }}>Execution Steps</h3>

        {run.steps && run.steps.length > 0 ? (
          <div style={{ marginTop: 12 }}>
            {run.steps.map((step) => {
              const logData = parseLog(step.log);
              const isOpen = expanded.has(step.id);

              return (
                <div
                  key={step.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: 8,
                    marginBottom: 8,
                    overflow: "hidden",
                  }}
                >
                  {/* STEP HEADER */}
                  <div
                    onClick={() => toggle(step.id)}
                    style={{
                      padding: "10px 14px",
                      background: "#f8fafc",
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      <Dot status={step.status} />
                      <span style={{ fontWeight: 600, fontSize: 14 }}>
                        {step.step}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          padding: "2px 8px",
                          borderRadius: 4,
                          background:
                            step.status === "success"
                              ? "#dcfce7"
                              : step.status === "failed"
                              ? "#fee2e2"
                              : "#fef3c7",
                          color:
                            step.status === "success"
                              ? "#166534"
                              : step.status === "failed"
                              ? "#991b1b"
                              : "#92400e",
                        }}
                      >
                        {step.status}
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        fontSize: 12,
                      }}
                    >
                      <span style={{ color: "#94a3b8" }}>
                        {new Date(step.created_at).toLocaleTimeString()}
                      </span>
                      <span>{isOpen ? "▼" : "▶"}</span>
                    </div>
                  </div>

                  {/* EXPANDED LOG */}
                  {isOpen && (
                    <div
                      style={{
                        padding: 14,
                        background: "#0f172a",
                        color: "#94a3b8",
                        fontFamily: "monospace",
                        fontSize: 12,
                        lineHeight: 1.7,
                        borderTop: "1px solid #e2e8f0",
                      }}
                    >
                      {logData.timestamp && (
                        <div>
                          <span style={{ color: "#64748b" }}>timestamp:</span>{" "}
                          {logData.timestamp}
                        </div>
                      )}
                      <div>
                        <span style={{ color: "#64748b" }}>level:</span>{" "}
                        <span
                          style={{
                            color:
                              logData.level === "error"
                                ? "#ef4444"
                                : logData.level === "warn"
                                ? "#facc15"
                                : "#22c55e",
                          }}
                        >
                          {logData.level ?? "info"}
                        </span>
                      </div>
                      <div>
                        <span style={{ color: "#64748b" }}>message:</span>{" "}
                        <span style={{ color: "#e2e8f0" }}>
                          {logData.message ?? step.log}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ color: "#94a3b8", marginTop: 12, fontSize: 14 }}>
            No steps recorded for this run.
          </p>
        )}
      </div>
    </div>
  );
}

// =========================
// SUB-COMPONENTS
// =========================
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { bg: string; color: string }> = {
    success: { bg: "#dcfce7", color: "#166534" },
    failed: { bg: "#fee2e2", color: "#991b1b" },
    running: { bg: "#fef3c7", color: "#92400e" },
    partial_success: { bg: "#e0f2fe", color: "#0369a1" },
    cancelled: { bg: "#f1f5f9", color: "#64748b" },
  };
  const s = map[status] ?? map.cancelled;

  return (
    <span
      style={{
        fontSize: 12,
        padding: "6px 14px",
        borderRadius: 12,
        background: s.bg,
        color: s.color,
        fontWeight: 600,
      }}
    >
      {status.replace("_", " ").toUpperCase()}
    </span>
  );
}

function Dot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    success: "#22c55e",
    failed: "#ef4444",
    running: "#f59e0b",
  };

  return (
    <span
      style={{
        display: "inline-block",
        width: 8,
        height: 8,
        borderRadius: "50%",
        background: colors[status] ?? "#94a3b8",
      }}
    />
  );
}
