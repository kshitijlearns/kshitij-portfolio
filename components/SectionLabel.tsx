/** Uppercase mono label: "02 / Overview". */
export function SectionLabel({
  number,
  children,
  className = "",
}: {
  number?: string | number;
  children: React.ReactNode;
  className?: string;
}) {
  const n = typeof number === "number" ? String(number).padStart(2, "0") : number;
  return (
    <p className={`label text-muted ${className}`}>
      {n && (
        <>
          <span className="text-accent">{n}</span>
          <span aria-hidden="true"> / </span>
          <span className="sr-only"> — </span>
        </>
      )}
      {children}
    </p>
  );
}
