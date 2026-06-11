"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import api from "../lib/api";

// =========================
// TYPES
// =========================
interface HealthStats {
  total: number;
  success: number;
  failed: number;
  partial_success: number;
  running: number;
}

// =========================
// DASHBOARD
// =========================
export default function Dashboard() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [health, setHealth] = useState<HealthStats>({
    total: 0,
    success: 0,
    failed: 0,
    partial_success: 0,
    running: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/workflows"),
      api.get("/workflows/stats").catch(() => ({ data: null })),
    ])
      .then(([wfRes, statsRes]) => {
        const data = Array.isArray(wfRes.data)
          ? wfRes.data
          : wfRes.data.data ?? [];
        setWorkflows(data);

        if (statsRes.data) {
          setHealth({
            total: Number(statsRes.data.total ?? 0),
            success: Number(statsRes.data.success ?? 0),
            failed: Number(statsRes.data.failed ?? 0),
            partial_success: Number(statsRes.data.partial_success ?? 0),
            running: Number(statsRes.data.running ?? 0),
          });
        }
      })
      .catch((err) => console.error("Fetch failed:", err))
      .finally(() => setLoading(false));
  }, []);

  const successRate =
    health.total > 0
      ? Math.round(
          ((health.success + health.partial_success) / health.total) * 100
        )
      : 0;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto" }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1 style={{ fontSize: 26, margin: 0 }}>Workflow Dashboard</h1>
          <p style={{ color: "#64748b", marginTop: 5 }}>
            Manage and monitor workflows
          </p>
        </div>

        <button
          onClick={() => router.push("/workflows/create")}
          style={{
            padding: "10px 14px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          + Create Workflow
        </button>
      </div>

      {/* HEALTH PANEL */}
      <div style={{ marginTop: 20 }}>
        <h3 style={{ fontSize: 13, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
          Execution Health
        </h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <HealthCard label="Total Runs" value={health.total} color="#3b82f6" />
          <HealthCard
            label="Success"
            value={health.success}
            color="#22c55e"
            sub={health.total > 0 ? `${successRate}% rate` : undefined}
          />
          <HealthCard label="Failed" value={health.failed} color="#ef4444" />
          <HealthCard label="Running" value={health.running} color="#f59e0b" />
        </div>
      </div>

      {/* WORKFLOW STATS */}
      <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
        <Stat label="Workflows" value={workflows.length} />
        <Stat
          label="Active"
          value={workflows.filter((w) => w.status === "active").length}
        />
      </div>

      {/* WORKFLOW GRID */}
      <div style={{ marginTop: 25 }}>
        {loading && (
          <div style={{ display: "grid", gap: 10 }}>
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </div>
        )}

        {!loading && workflows.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: 50,
              color: "#64748b",
              background: "white",
              borderRadius: 12,
              border: "1px dashed #cbd5e1",
            }}
          >
            No workflows yet. Create your first workflow 🚀
          </div>
        )}

        {!loading && workflows.length > 0 && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 16,
            }}
          >
            {workflows.map((wf) => (
              <div
                key={wf.id}
                onClick={() => router.push(`/workflows/${wf.id}`)}
                style={{
                  background: "white",
                  border: "1px solid #e2e8f0",
                  borderRadius: 14,
                  padding: 16,
                  transition: "0.2s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-3px)";
                  e.currentTarget.style.boxShadow =
                    "0 10px 15px -3px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <h3 style={{ margin: 0, fontSize: 16 }}>{wf.name}</h3>
                  <span
                    style={{
                      fontSize: 11,
                      padding: "3px 8px",
                      borderRadius: 999,
                      background: "#dcfce7",
                      color: "#166534",
                    }}
                  >
                    ACTIVE
                  </span>
                </div>

                <p style={{ fontSize: 12, color: "#64748b", marginTop: 8 }}>
                  Workflow automation
                </p>

                <span
                  style={{
                    fontSize: 13,
                    color: "#2563eb",
                    fontWeight: 500,
                  }}
                >
                  View →
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// =========================
// SUB-COMPONENTS
// =========================
function HealthCard({
  label,
  value,
  color,
  sub,
}: {
  label: string;
  value: number;
  color: string;
  sub?: string;
}) {
  return (
    <div
      style={{
        background: "white",
        padding: "14px 18px",
        borderRadius: 10,
        border: "1px solid #e2e8f0",
        minWidth: 130,
      }}
    >
      <div style={{ fontSize: 12, color: "#64748b" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color, marginTop: 4 }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div
      style={{
        background: "white",
        padding: 12,
        borderRadius: 10,
        border: "1px solid #e2e8f0",
        minWidth: 120,
      }}
    >
      <div style={{ fontSize: 12, color: "#64748b" }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 600 }}>{value}</div>
    </div>
  );
}

function Skeleton() {
  return (
    <div
      style={{
        height: 60,
        background: "#e2e8f0",
        borderRadius: 10,
      }}
    />
  );
}
