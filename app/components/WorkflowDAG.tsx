"use client";

import { useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Position,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

interface DefinitionNode {
  id: string;
}

interface DefinitionEdge {
  from: string;
  to: string;
}

interface WorkflowDAGProps {
  definition: {
    nodes: DefinitionNode[];
    edges: DefinitionEdge[];
  };
  status?: "idle" | "running" | "success" | "failed";
}

const STATUS_COLORS: Record<string, { bg: string; border: string }> = {
  idle: { bg: "#e0f2fe", border: "#0369a1" },
  running: { bg: "#fef3c7", border: "#d97706" },
  success: { bg: "#dcfce7", border: "#166534" },
  failed: { bg: "#fee2e2", border: "#991b1b" },
};

const EDGE_COLORS: Record<string, string> = {
  idle: "#0369a1",
  running: "#d97706",
  success: "#166534",
  failed: "#991b1b",
};

// Simple auto-layout: spread nodes in layers
function computeLayout(
  nodes: DefinitionNode[],
  edges: DefinitionEdge[]
): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();
  const inDegree = new Map<string, number>();
  const graph = new Map<string, string[]>();

  nodes.forEach((n) => {
    inDegree.set(n.id, 0);
    graph.set(n.id, []);
  });

  edges.forEach((e) => {
    graph.get(e.from)?.push(e.to);
    inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
  });

  // BFS layering
  const queue: string[] = [];
  inDegree.forEach((deg, id) => {
    if (deg === 0) queue.push(id);
  });

  const layerOf = new Map<string, number>();
  let idx = 0;
  while (idx < queue.length) {
    const current = queue[idx++];
    const layer = layerOf.get(current) ?? 0;
    if (!layerOf.has(current)) layerOf.set(current, 0);

    for (const child of graph.get(current) ?? []) {
      const childDeg = (inDegree.get(child) ?? 1) - 1;
      inDegree.set(child, childDeg);
      layerOf.set(child, Math.max(layerOf.get(child) ?? 0, layer + 1));
      if (childDeg === 0) queue.push(child);
    }
  }

  // Nodes without layers (disconnected)
  nodes.forEach((n) => {
    if (!layerOf.has(n.id)) layerOf.set(n.id, 0);
  });

  // Group by layer
  const layers = new Map<number, string[]>();
  layerOf.forEach((layer, id) => {
    if (!layers.has(layer)) layers.set(layer, []);
    layers.get(layer)!.push(id);
  });

  const X_SPACING = 220;
  const Y_SPACING = 100;

  layers.forEach((ids, layer) => {
    ids.forEach((id, i) => {
      positions.set(id, {
        x: layer * X_SPACING + 50,
        y: i * Y_SPACING + 50,
      });
    });
  });

  return positions;
}

export default function WorkflowDAG({
  definition,
  status = "idle",
}: WorkflowDAGProps) {
  const layout = useMemo(
    () => computeLayout(definition.nodes, definition.edges),
    [definition.nodes, definition.edges]
  );

  const rfNodes: Node[] = useMemo(
    () =>
      definition.nodes.map((node) => {
        const pos = layout.get(node.id) ?? { x: 0, y: 0 };
        const color = STATUS_COLORS[status] ?? STATUS_COLORS.idle;

        return {
          id: node.id,
          data: { label: node.id },
          position: pos,
          sourcePosition: Position.Right,
          targetPosition: Position.Left,
          style: {
            background: color.bg,
            border: `2px solid ${color.border}`,
            borderRadius: 8,
            padding: "10px 16px",
            fontSize: 14,
            fontWeight: 600,
            fontFamily: "inherit",
          },
        };
      }),
    [definition.nodes, layout, status]
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      definition.edges.map((edge, i) => ({
        id: `e${i}`,
        source: edge.from,
        target: edge.to,
        animated: status === "running",
        style: { stroke: EDGE_COLORS[status] ?? EDGE_COLORS.idle, strokeWidth: 2 },
      })),
    [definition.edges, status]
  );

  return (
    <div style={{ width: "100%", height: 400, background: "#f8fafc", borderRadius: 8 }}>
      <ReactFlow nodes={rfNodes} edges={rfEdges} fitView proOptions={{ hideAttribution: true }}>
        <Background color="#e2e8f0" gap={16} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeStrokeColor={EDGE_COLORS[status] ?? EDGE_COLORS.idle}
          maskColor="rgba(0,0,0,0.05)"
        />
      </ReactFlow>
    </div>
  );
}
