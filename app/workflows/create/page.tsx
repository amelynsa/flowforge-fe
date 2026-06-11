"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

export default function CreateWorkflowPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:8000/api/workflows",
        {
          name,
          // backend WAJIB ini
          definition: {
            nodes: [],
            edges: [],
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        }
      );

      router.push("/dashboard");
    } catch (err: any) {
      console.log(err.response?.data);
      setError(err.response?.data?.message || "Gagal membuat workflow");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h1>Create Workflow</h1>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>

        {/* NAME */}
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            padding: 10,
            border: "1px solid #ccc",
            borderRadius: 8,
          }}
        />

        {/* DESCRIPTION (optional UI only) */}
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{
            padding: 10,
            border: "1px solid #ccc",
            borderRadius: 8,
            minHeight: 100,
          }}
        />

        {/* ERROR */}
        {error && (
          <div style={{ color: "red", fontSize: 14 }}>
            {error}
          </div>
        )}

        {/* BUTTON */}
        <button
          type="submit"
          disabled={loading}
          style={{
            padding: 10,
            background: loading ? "#94a3b8" : "#2563eb",
            color: "white",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          {loading ? "Creating..." : "Create Workflow"}
        </button>

      </form>
    </div>
  );
}