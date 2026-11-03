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
  /** Short mark shown in the header logo. */
  initials: string;
  role: string;
  location: string;
  metadata: {
    title: string;
    description: string;
    /** Production URL, used for canonical / Open Graph links. */
    url: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subline: string;
  };
  capabilities: {
    heading: string;
    items: TitledText[];
  };
  projects: {
    heading: string;
    intro: string;
  };
  about: {
    heading: string;
    paragraphs: string[];
    /** Set to null to show an empty placeholder frame. Images go in /public. */
    photo: { src: string; alt: string; width: number; height: number } | null;
    facts: { label: string; value: string }[];
  };
  contact: {
    heading: string;
    statement: string;
    email: string;
    socials: Link[];
  };
  footer: {
    note: string;
  };
};

/* ------------------------------------------------------------------ */
/* Projects / case studies                                             */
/* ------------------------------------------------------------------ */

/** A node in the animated product map ("INPUT → PROCESS → OUTPUT"). */
export type FlowNode = {
  label: string;
  /** Optional small caption under the label. */
  detail?: string;
};

export type Decision = {
  title: string;
  thinking: string;
  decision: string;
  result: string;
};

export type Journey = {
  title: string;
  intro: string;
  /** "cards" renders a grid of numbered cards, "steps" a connected step flow. */
  layout: "cards" | "steps";
  items: TitledText[];
};

export type Metric = {
  /** Big number, e.g. "42%" or "3×". */
  value: string;
  label: string;
  description: string;
};

export type Project = {
  /** URL segment: /work/[slug] */
  slug: string;
  /** Display number, e.g. "01". */
  number: string;
  title: string;
  category: string;
  year: string;
  /** One-line summary used on the home page and the case-study hero. */
  summary: string;
  /** Nodes for the animated diagram (hero, hover preview, next-project link). */
  diagram: FlowNode[];
  meta: {
    role: string;
    scope: string;
    responsibilities: string[];
  };
  overview: { heading: string; body: string[] };
  problem: { heading: string; body: string[] };
  define: { heading: string; intro: string; principles: TitledText[] };
  structure: {
    heading: string;
    intro: string;
    steps: FlowNode[];
    caption: string;
  };
  decisions: { heading: string; items: Decision[] };
  solution: { heading: string; journeys: Journey[] };
  outcome: { heading: string; body: string[]; learnings: TitledText[] };
  success: { heading: string; metrics: Metric[] };
};
