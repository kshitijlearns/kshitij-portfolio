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
    /** Per heading line, sideways slide (vw) while the heading crosses the screen. + is right, − is left. */
    drift?: number[];
    paragraph: string;
    tagline: string;
  };

  contact: {
    lines: string[];
    cta: string;
    email: string;
    untangleHint: string;
    socials: Link[];
    /** The dialog the cta opens. Sending opens the visitor's mail app, addressed to `email`. */
    talk: {
      /** Two lines; the second is set in the accent colour. */
      title: [string, string];
      /** One entry per line. */
      subtitle: string[];
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      messageLabel: string;
      messagePlaceholder: string;
      send: string;
      /** Subject line of the email (the sender's name is added after it). */
      subject: string;
      /** Accessible label of the close button. */
      close: string;
    };
  };
};

export type Discipline = { title: string; items: TitledText[] };

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

/** The set of floating objects drawn in a project's home-page "world". */
export type WorldKit = "documents" | "dashboard" | "blueprint" | "receipts" | "cards" | "palace";

/** A box in the product map diagram. */
export type MapNode = {
  kind: "source" | "list" | "page";
  title: string;
  /** Rows shown in a "list" node, e.g. ["Lorem", "Ipsum", "Dolor"]. */
  rows?: string[];
  /** Small line under the rows of a "list" node. */
  footer?: string;
};

export type Note = TitledText;

/** `figure` picks the drawing (components/thread/stakeholders.ts); `need` sits under the name, `pains` on the other side of the page. */
export type Stakeholder = { figure: "brand" | "agency" | "creator"; name: string; need: string; pains: { title: string; copy: string }[] };

type ProjectBase = {
  slug: string;
  number: string;
  title: string;
  category: string;
  /** One-liner for the home page and the "next project" block. */
  statement: string;
  /**
   * Optional heading + line for the top right of the home-page world. With it, the
   * statement moves to sit just above the giant title on the left.
   */
  pitch?: { heading: string; text: string };
  theme: "light" | "dark";
  world: WorldKit;

  /** Short paragraph under the case-study title; also the page description for search and link previews. */
  summary: string;
  /** Optional large lockup shown under the title in place of the summary: small lead, big lines, small lines beside them. */
  tagline?: { lead: string; big: string[]; rest: string[] };
  /** Small line at the right under the title (default "Project study"). */
  context?: string;
  map: { nodes: MapNode[] };
};

export type StoryVideo = { youtube: string; title: string; poster: string };

/** One chapter of a `story`. Whatever is present is shown, in this order. */
export type StoryChapter = {
  id: string;
  label: string;
  /** Shorter label for the header nav (default: `label`). */
  nav?: string;
  heading: string;
  /** One entry per paragraph. Wrap phrases in ** to highlight them. */
  copy?: string[];
  video?: StoryVideo;
  flow?: { steps: string[]; caption?: string };
  notes?: Note[];
  /** 16:9 images from /public. */
  shots?: { src: string; alt: string }[];
  builtWith?: string[];
  links?: Link[];
};

/** The standard case-study chapters. */
export type CaseStudy = {
  story?: undefined;
  overview: { heading: string; copy: string };
  problem: { heading: string; copy: string };
  /** Shown in the Problem chapter in place of `problem`: people the thread draws while scrolling. */
  stakeholders?: { heading: string; note?: string; people: Stakeholder[] };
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

/** A project is told either in the standard case-study chapters or in its own (`story`). */
export type Project = ProjectBase & (CaseStudy | { story: StoryChapter[] });
