"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "../../../lib/api";

// =========================
// TYPES
// =========================
interface Definition {
  nodes: Array<{ id: string }>;
  edges: Array<{ from: string; to: string }>;
}

// =========================
// EDIT WORKFLOW PAGE
// =========================
export default function EditWorkflow() {
  const params = useParams();
  const router = useRouter();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [name, setName] = useState("");
  const [definition, setDefinition] = useState<Definition>({
    nodes: [],
    edges: [],
  });
  const [newNode, setNewNode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // =========================
  // LOAD WORKFLOW + LATEST DEFINITION
  // =========================
  useEffect(() => {
    if (!id) return;
    setLoading(true);

    api
      .get(`/workflows/${id}`)
      .then((res) => {
        // API returns { data: { ... }, latest_version: { definition: {...} } }
        const wf = res.data.data ?? res.data;
        setName(wf.name ?? "");

        const def = res.data.latest_version?.definition;
        if (def && typeof def === "object") {
          setDefinition({
            nodes: Array.isArray(def.nodes) ? def.nodes : [],
            edges: Array.isArray(def.edges) ? def.edges : [],
          });
        }
      })
      .catch((err) => {
        console.error("Load workflow error:", err);
        setError("Failed to load workflow");
      })
      .finally(() => setLoading(false));
  }, [id]);

  // =========================
  // ADD NODE
  // =========================
  const addNode = () => {
    const trimmed = newNode.trim();
    if (!trimmed) return;
    if (definition.nodes.some((n) => n.id === trimmed)) {
      setError(`Node "${trimmed}" already exists`);
      return;
    }
    setDefinition((prev) => ({
      ...prev,
      nodes: [...prev.nodes, { id: trimmed }],
    }));
    setNewNode("");
    setError("");
  };

  // =========================
  // REMOVE NODE (+ connected edges)
  // =========================
  const removeNode = (nodeId: string) => {
    setDefinition((prev) => ({
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      edges: prev.edges.filter(
        (e) => e.from !== nodeId && e.to !== nodeId
      ),
    }));
  };

  // =========================
  // ADD EDGE
  // =========================
  const [edgeFrom, setEdgeFrom] = useState("");
  const [edgeTo, setEdgeTo] = useState("");

  const addEdge = () => {
    if (!edgeFrom || !edgeTo) return;
    if (edgeFrom === edgeTo) {
      setError("Cannot connect node to itself");
      return;
    }
    if (definition.edges.some((e) => e.from === edgeFrom && e.to === edgeTo)) {
      setError("Edge already exists");
      return;
    }
    setDefinition((prev) => ({
      ...prev,
      edges: [...prev.edges, { from: edgeFrom, to: edgeTo }],
    }));
    setEdgeFrom("");
    setEdgeTo("");
    setError("");
  };

  // =========================
  // REMOVE EDGE
  // =========================
  const removeEdge = (from: string, to: string) => {
    setDefinition((prev) => ({
      ...prev,
      edges: prev.edges.filter(
        (e) => !(e.from === from && e.to === to)
      ),
    }));
  };

  // =========================
  // SAVE (preserve existing definition!)
  // =========================
  const handleSave = async () => {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      await api.put(`/workflows/${id}`, {
        name: name.trim(),
        definition, // ← PRESERVED, bukan hardcoded kosong
      });

      router.push(`/workflows/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Update failed");
    } finally {
      setSaving(false);
    }
  };

  // =========================
  // RENDER
  // =========================
  if (loading) {
    return (
      <div style={{ padding: 40, color: "#64748b" }}>
        Loading workflow...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h1 style={{ fontSize: 22, marginBottom: 20 }}>Edit Workflow</h1>

      {error && (
        <div
          style={{
            color: "#ef4444",
            background: "#fef2f2",
            padding: "10px 14px",
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 14,
          }}
        >
          {error}
        </div>
      )}

      {/* NAME */}
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 20,
          marginBottom: 16,
        }}
      >
        <label style={{ display: "block", fontSize: 13, marginBottom: 6 }}>
          Workflow Name
        </label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Workflow"
          style={{
            width: "100%",
            padding: "10px 12px",
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            fontSize: 14,
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* NODES */}
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 20,
          marginBottom: 16,
        }}
      >
        <h3 style={{ marginTop: 0, fontSize: 15 }}>Nodes</h3>

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <input
            value={newNode}
            onChange={(e) => setNewNode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNode()}
            placeholder="Node ID (e.g. A)"
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              fontSize: 14,
              flex: 1,
            }}
          />
          <button
            onClick={addNode}
            style={{
              padding: "8px 14px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            + Add
          </button>
        </div>

        {definition.nodes.length === 0 && (
          <div style={{ color: "#94a3b8", fontSize: 13 }}>
            No nodes yet. Add at least one node.
          </div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {definition.nodes.map((node) => (
            <span
              key={node.id}
              style={{
                padding: "6px 12px",
                background: "#e0f2fe",
                border: "1px solid #7dd3fc",
                borderRadius: 6,
                fontSize: 13,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {node.id}
              <button
                onClick={() => removeNode(node.id)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#ef4444",
                  cursor: "pointer",
                  fontSize: 14,
                  padding: 0,
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* EDGES */}
      <div
        style={{
          background: "white",
          border: "1px solid #e2e8f0",
          borderRadius: 14,
          padding: 20,
          marginBottom: 16,
        }}
      >
        <h3 style={{ marginTop: 0, fontSize: 15 }}>Edges</h3>

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <select
            value={edgeFrom}
            onChange={(e) => setEdgeFrom(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              fontSize: 14,
              flex: 1,
            }}
          >
            <option value="">From...</option>
            {definition.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>

          <span style={{ lineHeight: "36px", color: "#94a3b8" }}>→</span>

          <select
            value={edgeTo}
            onChange={(e) => setEdgeTo(e.target.value)}
            style={{
              padding: "8px 12px",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              fontSize: 14,
              flex: 1,
            }}
          >
            <option value="">To...</option>
            {definition.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>

          <button
            onClick={addEdge}
            disabled={!edgeFrom || !edgeTo}
            style={{
              padding: "8px 14px",
              background: edgeFrom && edgeTo ? "#2563eb" : "#94a3b8",
              color: "white",
              border: "none",
              borderRadius: 8,
              cursor: edgeFrom && edgeTo ? "pointer" : "not-allowed",
            }}
          >
            + Add
          </button>
        </div>

        {definition.edges.length === 0 && (
          <div style={{ color: "#94a3b8", fontSize: 13 }}>
            No edges yet. Connect nodes to define flow.
          </div>
        )}

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {definition.edges.map((edge, i) => (
            <span
              key={`${edge.from}-${edge.to}-${i}`}
              style={{
                padding: "6px 12px",
                background: "#fef3c7",
                border: "1px solid #fcd34d",
                borderRadius: 6,
                fontSize: 13,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              {edge.from} → {edge.to}
              <button
                onClick={() => removeEdge(edge.from, edge.to)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#ef4444",
                  cursor: "pointer",
                  fontSize: 14,
                  padding: 0,
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      {/* ACTIONS */}
      <div style={{ display: "flex", gap: 10 }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            padding: "10px 18px",
            background: saving ? "#94a3b8" : "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: saving ? "not-allowed" : "pointer",
            fontWeight: 500,
          }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>

        <button
          onClick={() => router.push(`/workflows/${id}`)}
          style={{
            padding: "10px 18px",
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
