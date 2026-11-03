/** CSS-only entrance for above-the-fold content (no JS needed, good for LCP). */
export function Rise({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={`rise ${className}`} style={{ "--delay": `${delay}s` } as React.CSSProperties}>
      {children}
    </div>
  );
}
