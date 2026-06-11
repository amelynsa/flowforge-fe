"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../lib/api";
import WorkflowDAG from "../../components/WorkflowDAG";

// =========================
// TYPES
// =========================
interface StepLog {
  id: number;
  step: string;
  status: string;
  message: string;
  timestamp: string;
  level: string;
}

interface WorkflowVersion {
  id: number;
  version: number;
  definition: {
    nodes: Array<{ id: string }>;
    edges: Array<{ from: string; to: string }>;
  };
}

interface WorkflowData {
  id: number;
  name: string;
  tenant_id: number;
}

// =========================
// COMPONENT
// =========================
export default function WorkflowDetail() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [workflow, setWorkflow] = useState<WorkflowData | null>(null);
  const [latestVersion, setLatestVersion] = useState<WorkflowVersion | null>(null);
  const [loading, setLoading] = useState(true);

  const [running, setRunning] = useState(false);
  const [currentRunId, setCurrentRunId] = useState<number | null>(null);
  const [steps, setSteps] = useState<StepLog[]>([]);
  const [runStatus, setRunStatus] = useState<string>("idle");

  // Read role for conditional UI
  const userRole = typeof window !== "undefined"
    ? localStorage.getItem("user_role") ?? "viewer"
    : "viewer";
  const isAdmin = userRole === "admin";

  // =========================
  // FETCH WORKFLOW
  // =========================
  useEffect(() => {
    if (!id) return;
    setLoading(true);

    api
      .get(`/workflows/${id}`)
      .then((res) => {
        const data = res.data.data ?? res.data;
        setWorkflow(data);
        setLatestVersion(res.data.latest_version ?? null);
      })
      .catch((err) => {
        console.error("Fetch workflow error:", err);
        setWorkflow(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  // =========================
  // SSE REAL-TIME UPDATES
  // =========================
  useEffect(() => {
    if (!currentRunId) return;

    const token = localStorage.getItem("token");
    // SSE doesn't support custom headers, so we pass token as query param
    const url = `http://localhost:8000/api/workflows/${currentRunId}/stream?token=${token}`;
    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.stream_complete) {
          eventSource.close();
          setRunning(false);
          return;
        }

        if (data.error) {
          console.error("Stream error:", data.error);
          eventSource.close();
          setRunning(false);
          return;
        }

        if (data.steps) setSteps(data.steps);
        if (data.status) setRunStatus(data.status);

        if (data.completed) {
          eventSource.close();
          setRunning(false);
        }
      } catch (e) {
        console.error("SSE parse error:", e);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
      setRunning(false);
    };

    return () => eventSource.close();
  }, [currentRunId]);

  // =========================
  // DELETE WORKFLOW
  // =========================
  const handleDelete = async () => {
    if (!confirm("Delete this workflow?")) return;
    try {
      await api.delete(`/workflows/${id}`);
      router.push("/dashboard");
    } catch (err: any) {
      const status = err.response?.status;
      if (status === 403) {
        alert("Only admins can delete workflows.");
      } else {
        alert("Delete failed: " + (err.response?.data?.message ?? "Unknown error"));
      }
    }
  };

  // =========================
  // RUN WORKFLOW
  // =========================
  const handleRun = async () => {
    if (!latestVersion?.definition) {
      alert("No workflow definition found");
      return;
    }

    try {
      const res = await api.post("/workflows/trigger", {
        workflow_id: workflow!.id,
        nodes: latestVersion.definition.nodes,
        edges: latestVersion.definition.edges,
        max_retries: 3,
      });

      setCurrentRunId(res.data.workflow_run_id);
      setRunning(true);
      setSteps([]);
      setRunStatus("running");
    } catch (err: any) {
      alert(err.response?.data?.message ?? "Failed to start workflow");
    }
  };

  // =========================
  // LOADING / EMPTY
  // =========================
  if (loading) {
    return (
      <div style={{ padding: 40, color: "#64748b" }}>Loading workflow...</div>
    );
  }

  if (!workflow) {
    return (
      <div style={{ padding: 40, color: "#ef4444" }}>Workflow not found.</div>
    );
  }

  const definition = latestVersion?.definition ?? { nodes: [], edges: [] };
  const hasNodes = definition.nodes.length > 0;

  // =========================
  // RENDER
  // =========================
  return (
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>{workflow.name}</h1>
            <p style={{ color: "#64748b", marginTop: 4, fontSize: 13 }}>
              ID: {workflow.id}
              {latestVersion && ` · Version ${latestVersion.version}`}
            </p>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => router.push(`/workflows/${id}/edit`)}
              style={btnOutline}
            >
              Edit
            </button>
            {isAdmin && (
              <button
                onClick={handleDelete}
                style={{ ...btnOutline, color: "#ef4444", borderColor: "#fecaca" }}
              >
                Delete
              </button>
            )}
          </div>
        </div>

        <div style={{ marginTop: 16, display: "flex", gap: 10, alignItems: "center" }}>
          <button
            onClick={handleRun}
            disabled={running || !hasNodes}
            style={{
              padding: "10px 18px",
              background: running || !hasNodes ? "#94a3b8" : "#2563eb",
              color: "white",
              border: "none",
              borderRadius: 8,
              cursor: running || !hasNodes ? "not-allowed" : "pointer",
              fontWeight: 500,
              opacity: running ? 0.7 : 1,
            }}
          >
            {running ? "⏳ Running..." : "▶ Run Workflow"}
          </button>
          {!hasNodes && !running && (
            <span style={{ fontSize: 12, color: "#f59e0b" }}>
              Add nodes before running
            </span>
          )}

          <button onClick={() => router.push("/runs")} style={btnOutline}>
            View Runs
          </button>
        </div>
      </div>

      {/* DAG VISUALIZATION */}
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 20,
          marginBottom: 20,
        }}
      >
        <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 16 }}>
          Workflow Structure
        </h3>
        {definition.nodes.length > 0 ? (
          <WorkflowDAG definition={definition} status={runStatus as any} />
        ) : (
          <div
            style={{
              padding: 40,
              textAlign: "center",
              color: "#94a3b8",
              background: "#f8fafc",
              borderRadius: 8,
            }}
          >
            No nodes defined. Edit the workflow to add a definition.
          </div>
        )}
      </div>

      {/* REAL-TIME EXECUTION LOGS */}
      {running && (
        <div
          style={{
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 14,
            padding: 20,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ marginTop: 0, marginBottom: 12, fontSize: 16 }}>
              Execution Progress
            </h3>
            <span
              style={{
                fontSize: 11,
                padding: "3px 10px",
                borderRadius: 999,
                background: "#fef3c7",
                color: "#92400e",
                fontWeight: 600,
              }}
            >
              LIVE
            </span>
          </div>

          <div
            style={{
              background: "#0f172a",
              color: "#22c55e",
              padding: 16,
              borderRadius: 8,
              fontFamily: "monospace",
              fontSize: 13,
              lineHeight: 1.8,
              maxHeight: 320,
              overflow: "auto",
            }}
          >
            {steps.length === 0 && (
              <div style={{ color: "#64748b" }}>
                Waiting for execution to start...
              </div>
            )}
            {steps.map((step, i) => (
              <div key={step.id ?? i}>
                <span style={{ color: "#64748b" }}>
                  {step.timestamp
                    ? new Date(step.timestamp).toLocaleTimeString()
                    : ""}
                </span>
                <span style={{ marginLeft: 12 }}>
                  [{step.step}]{" "}
                  <span
                    style={{
                      color:
                        step.status === "success"
                          ? "#22c55e"
                          : step.status === "failed"
                          ? "#ef4444"
                          : "#facc15",
                    }}
                  >
                    {step.status}
                  </span>
                  : {step.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DEBUG: JSON RAW */}
      <details style={{ marginTop: 20 }}>
        <summary style={{ cursor: "pointer", fontSize: 13, color: "#64748b" }}>
          Raw definition JSON
        </summary>
        <pre
          style={{
            background: "#f8fafc",
            padding: 16,
            borderRadius: 8,
            fontSize: 12,
            overflow: "auto",
          }}
        >
          {JSON.stringify(definition, null, 2)}
        </pre>
      </details>
    </div>
  );
}

// =========================
// SHARED STYLES
// =========================
const btnOutline = {
  padding: "8px 14px",
  background: "white",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 13,
  color: "#334155",
} as const;
