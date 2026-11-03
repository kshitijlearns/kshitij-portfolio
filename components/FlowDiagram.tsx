import type { FlowNode } from "@/content/types";

type Props = {
  nodes: FlowNode[];
  /** Accessible name for the diagram. */
  label: string;
  /** Seconds for one full loop of the marquee. */
  duration?: number;
  size?: "lg" | "md";
};

/**
 * Looping "product map": a marquee of numbered, labelled nodes joined by
 * animated connectors. Driven entirely by `nodes`, so each project defines its own.
 */
export function FlowDiagram({ nodes, label, duration, size = "lg" }: Props) {
  // Repeat the sequence until one copy is wide enough to fill the screen.
  const repeats = Math.max(1, Math.ceil(8 / nodes.length));
  const sequence = Array.from({ length: repeats }, () => nodes).flat();
  const total = nodes.length;
  const pulse = total * 0.9;

  const Copy = ({ hidden }: { hidden?: boolean }) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {sequence.map((node, i) => {
        const step = i % total;
        return (
          <li key={i} className="flex items-center">
            <div
              className={`node-pulse flex flex-col gap-2 rounded-sm border border-line bg-bg text-muted ${
                size === "lg" ? "min-w-48 px-6 py-5" : "min-w-36 px-4 py-3"
              }`}
              style={
                {
                  "--pulse-duration": `${pulse}s`,
                  "--pulse-delay": `${step * 0.9}s`,
                } as React.CSSProperties
              }
            >
              <span className="label">{String(step + 1).padStart(2, "0")}</span>
              <span
                className={`font-display leading-none text-fg ${size === "lg" ? "text-3xl" : "text-2xl"}`}
              >
                {node.label}
              </span>
              {node.detail && <span className="label text-[0.65rem] opacity-70">{node.detail}</span>}
            </div>
            <span aria-hidden="true" className="flex items-center text-muted">
              <span className={`flow-line block h-px ${size === "lg" ? "w-16" : "w-10"}`} />
              <span className="label -ml-1">▸</span>
            </span>
          </li>
        );
      })}
    </ul>
  );

  return (
    <figure
      role="img"
      aria-label={`${label}: ${nodes.map((n, i) => `${i + 1}. ${n.label}`).join(", ")}`}
      className="marquee relative overflow-hidden border-y border-line py-8 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
    >
      <div
        className="marquee-track flex w-max"
        style={{ "--marquee-duration": `${duration ?? sequence.length * 5}s` } as React.CSSProperties}
      >
        <Copy />
        <Copy hidden />
      </div>
    </figure>
  );
}
