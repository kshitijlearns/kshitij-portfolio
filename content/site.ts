import type { SiteContent } from "./types";

/**
 * Site-wide copy. Everything in [brackets] is placeholder text — replace it.
 */
export const site: SiteContent = {
  name: "Kshitij",
  initials: "K",
  role: "[Your role — e.g. Product Designer]",
  location: "[City, Country]",

  metadata: {
    title: "Kshitij — [Your role]",
    description: "[One-sentence description of you and your work for search engines and link previews.]",
    url: "https://kshitij-portfolio-hazel.vercel.app",
  },

  hero: {
    eyebrow: "[Role] · [City] · [Available from Month YYYY]",
    headline: "[A big, confident statement about the kind of work you do and why it matters.]",
    subline:
      "[A short subline — one or two sentences that add context: who you work with, what you care about, what you're doing now.]",
  },

  capabilities: {
    heading: "[What I do]",
    items: [
      { title: "[Capability one]", description: "[One line describing this skill or service.]" },
      { title: "[Capability two]", description: "[One line describing this skill or service.]" },
      { title: "[Capability three]", description: "[One line describing this skill or service.]" },
      { title: "[Capability four]", description: "[One line describing this skill or service.]" },
      { title: "[Capability five]", description: "[One line describing this skill or service.]" },
    ],
  },

  projects: {
    heading: "[Selected work]",
    intro: "[A sentence introducing the case studies below.]",
  },

  about: {
    heading: "[A short line about you]",
    paragraphs: [
      "[First paragraph of your bio — background, what you focus on, how you work.]",
      "[Second paragraph — what you're interested in, where you've worked, or what you do outside work.]",
    ],
    photo: null,
    facts: [
      { label: "Based in", value: "[City, Country]" },
      { label: "Currently", value: "[Role @ Company]" },
      { label: "Previously", value: "[Company, Company]" },
    ],
  },

  contact: {
    heading: "[Let's build something together.]",
    statement: "[A closing line inviting people to get in touch — what you're open to.]",
    email: "hello@example.com",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/" },
      { label: "GitHub", href: "https://github.com/" },
      { label: "Read.cv", href: "https://read.cv/" },
      { label: "X / Twitter", href: "https://x.com/" },
    ],
  },

  footer: {
    note: "[Designed & built by Kshitij]",
  },
};
