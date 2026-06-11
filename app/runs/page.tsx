"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../lib/api";

// =========================
// TYPES
// =========================
interface Run {
  id: number;
  status: string;
  started_at: string;
  finished_at: string | null;
  workflow?: { id: number; name: string };
}

// =========================
// RUNS PAGE
// =========================
export default function Runs() {
  const router = useRouter();
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    params.set("page", String(page));

    api
      .get(`/workflows/runs?${params.toString()}`)
      .then((res) => {
        const data = res.data.data ?? res.data ?? [];
        setRuns(Array.isArray(data) ? data : []);
        setTotalPages(res.data.last_page ?? 1);
      })
      .catch((err) => console.error("Fetch runs failed:", err))
      .finally(() => setLoading(false));
  }, [filter, page]);

  // =========================
  // RENDER
  // =========================
  return (
    <div style={{ maxWidth: 1000, margin: "0 auto" }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: 24, margin: 0 }}>Run History</h1>

        {/* FILTER BUTTONS */}
        <div style={{ display: "flex", gap: 8 }}>
          {(["all", "success", "failed", "running"] as const).map((status) => (
            <button
              key={status}
              onClick={() => {
                setFilter(status);
                setPage(1);
              }}
              style={{
                padding: "6px 14px",
                background: filter === status ? "#2563eb" : "white",
                color: filter === status ? "white" : "#64748b",
                border:
                  filter === status ? "none" : "1px solid #e2e8f0",
                borderRadius: 6,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              {status === "all"
                ? "All"
                : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* RUN LIST */}
      {loading && (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>
          Loading runs...
        </div>
      )}

      {!loading && runs.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: 50,
            background: "white",
            borderRadius: 12,
            border: "1px dashed #cbd5e1",
            color: "#64748b",
          }}
        >
          No runs found
        </div>
      )}

      {!loading &&
        runs.map((run) => (
          <div
            key={run.id}
            onClick={() => router.push(`/runs/${run.id}`)}
            style={{
              background: "white",
              border: "1px solid #e2e8f0",
              borderRadius: 10,
              padding: 16,
              marginBottom: 10,
              cursor: "pointer",
              transition: "0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow =
                "0 4px 6px -1px rgba(0,0,0,0.07)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "none";
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>
                  {run.workflow?.name ?? "Unknown Workflow"}
                </div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>
                  Run #{run.id}
                  {run.started_at && (
                    <>
                      {" · "}
                      {new Date(run.started_at).toLocaleString()}
                    </>
                  )}
                  {run.finished_at && run.started_at && (
                    <>
                      {" · "}
                      {Math.round(
                        (new Date(run.finished_at).getTime() -
                          new Date(run.started_at).getTime()) /
                          1000
                      )}
                      s
                    </>
                  )}
                </div>
              </div>

              <StatusBadge status={run.status} />
            </div>
          </div>
        ))}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 8,
            marginTop: 20,
          }}
        >
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            style={{
              padding: "6px 14px",
              border: "1px solid #e2e8f0",
              borderRadius: 6,
              cursor: page <= 1 ? "not-allowed" : "pointer",
              opacity: page <= 1 ? 0.4 : 1,
              background: "white",
            }}
          >
            ← Prev
          </button>
          <span style={{ padding: "6px 12px", fontSize: 13, color: "#64748b" }}>
            Page {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            style={{
              padding: "6px 14px",
              border: "1px solid #e2e8f0",
              borderRadius: 6,
              cursor: page >= totalPages ? "not-allowed" : "pointer",
              opacity: page >= totalPages ? 0.4 : 1,
              background: "white",
            }}
          >
            Next →
          </button>
        </div>
      )}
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

  const style = map[status] ?? map.cancelled;

  return (
    <span
      style={{
        fontSize: 11,
        padding: "4px 10px",
        borderRadius: 12,
        background: style.bg,
        color: style.color,
        fontWeight: 600,
        letterSpacing: 0.5,
      }}
    >
      {status.replace("_", " ").toUpperCase()}
    </span>
  );
}
