/**
 * Content types. Every piece of copy on the site is described here,
 * so TypeScript will tell you if a content file is missing something.
 */

export type Link = { label: string; href: string };
export type TitledText = { title: string; description: string };

/* ------------------------------------------------------------------ */
/* Site                                                                */
/* ------------------------------------------------------------------ */

export type SiteContent = {
  name: string;
  /** Header monogram. */
  initials: string;
  metadata: { title: string; description: string; url: string };

  hero: {
    /** One entry per line of the giant headline. */
    lines: string[];
    support: string;
    scrollCue: string;
    /** Text in the headline the thread's bird hovers over (first match). */
    birdOver?: string;
    /** Three short tags stuck on the TV stack (top, middle, bottom). */
    tags?: string[];
    /** Phrases in the headline shown in the accent colour. */
    highlight?: string[];
    /** Per headline line, sideways slide (vw) over the first screen of scrolling. */
    drift?: number[];
  };

  /** Light intro under the hero, with the thread-drawn diagram. */
  practice: {
    lines: string[];
    description: string;
    /** Three labels placed along the thread drawing. */
    labels: [string, string, string];
  };

  capabilities: {
    /** The last line is highlighted in the accent colour. */
    lines: string[];
    /** Exactly two disciplines: one on each side of the orbit. */
    disciplines: [Discipline, Discipline];
    /** Per heading line, sideways slide (vw) while the heading crosses the screen. + is right, − is left. */
    drift?: number[];
  };

  about: {
    lines: string[];
    paragraph: string;
    tagline: string;
  };

  contact: {
    lines: string[];
    cta: string;
    email: string;
    untangleHint: string;
    socials: Link[];
  };
};

export type Discipline = { title: string; items: TitledText[] };

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

/** The set of floating objects drawn in a project's home-page "world". */
export type WorldKit = "documents" | "assistant" | "dashboard" | "blueprint" | "receipts" | "cards";

/** A box in the product map diagram. */
export type MapNode = {
  kind: "source" | "list" | "page";
  title: string;
  /** Rows shown in a "list" node, e.g. ["Lorem", "Ipsum", "Dolor"]. */
  rows?: string[];
};

export type Note = TitledText;

export type Project = {
  slug: string;
  number: string;
  title: string;
  category: string;
  /** One-liner for the home page and the "next project" block. */
  statement: string;
  theme: "light" | "dark";
  world: WorldKit;

  /** Large sentence under the case-study title. */
  summary: string;
  map: { nodes: MapNode[]; caption: string };
  meta: { role: string; scope: string; responsibilities: string };

  overview: { heading: string; copy: string };
  problem: { heading: string; copy: string };
  define: { heading: string; copy: string; notes: Note[] };
  structure: { heading: string; copy: string; steps: string[]; caption: string };
  decisions: {
    heading: string;
    items: { title: string; thinking: string; decision: string; result: string }[];
  };
  solution: {
    heading: string;
    journeys: {
      title: string;
      copy: string;
      notes?: Note[];
      flow?: { steps: string[]; caption: string };
    }[];
  };
  outcome: { heading: string; copy: string; notes: Note[] };
  success: {
    heading: string;
    copy: string;
    metrics: { label: string; value: string; description: string }[];
  };
};
