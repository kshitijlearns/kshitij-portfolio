import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-page flex min-h-[80svh] flex-col justify-end pb-24 pt-40">
      <p className="label text-muted">
        <span className="text-accent">404</span> / Not found
      </p>
      <h1 className="mt-8 font-display text-[clamp(3rem,9vw,8rem)] leading-[0.9]">This page doesn&apos;t exist.</h1>
      <Link href="/" className="label mt-12 text-fg underline underline-offset-8 hover:text-accent">
        ← Back home
      </Link>
    </section>
  );
}
