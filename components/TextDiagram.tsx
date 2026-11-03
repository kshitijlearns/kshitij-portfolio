import type { FlowNode } from "@/content/types";

/**
 * Compact, text-only diagram: [01 INPUT] ──▸ [02 PROCESS] ──▸ [03 OUTPUT]
 * Nodes light up one after another; connectors flow. Used for hover previews.
 */
export function TextDiagram({ nodes, className = "" }: { nodes: FlowNode[]; className?: string }) {
  const step = 0.7;
  return (
    <ol
      className={`label flex flex-wrap items-center gap-y-3 text-muted ${className}`}
      aria-label={`Process: ${nodes.map((n) => n.label).join(" to ")}`}
    >
      {nodes.map((node, i) => (
        <li key={i} className="flex items-center">
          <span
            className="node-pulse whitespace-nowrap rounded-sm border border-line px-2.5 py-1.5"
            style={
              {
                "--pulse-duration": `${nodes.length * step}s`,
                "--pulse-delay": `${i * step}s`,
              } as React.CSSProperties
            }
          >
            <span className="opacity-60">{String(i + 1).padStart(2, "0")}</span> {node.label}
          </span>
          {i < nodes.length - 1 && (
            <span aria-hidden="true" className="flex items-center px-1.5">
              <span className="flow-line block h-px w-6" />
              <span className="-ml-0.5">▸</span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
