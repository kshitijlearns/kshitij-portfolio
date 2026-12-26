import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { site } from "@/content/site";
import { projects } from "@/content/projects";
import { Header } from "@/components/Header";
import { Loader } from "@/components/Loader";
import { Cursor } from "@/components/Cursor";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  metadataBase: new URL(site.metadata.url),
  title: { default: site.metadata.title, template: `%s — ${site.name}` },
  description: site.metadata.description,
  openGraph: {
    title: site.metadata.title,
    description: site.metadata.description,
    url: site.metadata.url,
    siteName: site.name,
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Skip the intro before first paint for returning visitors and reduced motion. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("intro-seen")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("intro-seen")}catch(e){}`,
          }}
        />
      </head>
      <body>
        <noscript>
          <style>{`[data-loader]{display:none!important}`}</style>
        </noscript>
        <a
          href="#main-content"
          className="kicker fixed left-4 top-4 z-[110] -translate-y-24 bg-accent px-4 py-3 text-paper transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <Loader />
          <Header studies={projects.map((p) => ({ slug: p.slug, nav: p.story?.map((c) => ({ label: c.nav ?? c.label, id: c.id })) }))} />
          <main id="main-content" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Cursor />
        </SmoothScroll>
      </body>
    </html>
  );
}
