import Link from "next/link";

export default function NotFound() {
  return (
    <section className="theme-dark px-page flex min-h-[100svh] flex-col justify-end pb-16 pt-40">
      <p className="kicker text-muted">
        <span className="text-accent">404</span> / Not found
      </p>
      <h1 className="display mt-8 text-[16vw] uppercase leading-[0.82]">Lost the thread.</h1>
      <Link href="/" className="kicker link-underline mt-12 self-start pb-1">
        ← Back home
      </Link>
    </section>
  );
}
