import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-wrap items-center justify-between gap-4 py-8">
        <p className="label text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
        <p className="label text-muted">{site.footer.note}</p>
      </div>
    </footer>
  );
}
