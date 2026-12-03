import type { SiteContent } from "./types";

/**
 * Site-wide copy. Everything is lorem ipsum placeholder text — replace it.
 */
export const site: SiteContent = {
  name: "Kshitij",
  initials: "KS",
  metadata: {
    title: "Kshitij — Lorem ipsum",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    url: "https://kshitij-portfolio-hazel.vercel.app",
  },

  hero: {
    // One entry per line of the headline. Keep lines short: the headline never wraps on its own.
    lines: ["A product designer", "working across", "digital experiences", "and intelligent", "systems."],
    support: "I connect human intent, product behavior and the systems underneath.",
    scrollCue: "Scroll to follow the thread",
    // The bird's beak points at the first occurrence of this text in the headline (case-sensitive,
    // as typed in `lines`): the first "e" is the E in DESIGNER.
    birdOver: "e",
    // Hand-drawn tags stuck on the TV stack.
    tags: ["Intent", "Interaction", "System"],
    // Words in the headline set in the accent colour.
    highlight: ["product designer", "digital experiences"],
    // Per line: how far (vw) it slides as you scroll the first screen. + right, − left.
    drift: [6, 0, -6, 0, 0],
  },

  practice: {
    lines: ["Lorem ipsum", "dolor sit", "amet elit", "sed do."],
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt.",
    labels: ["Lorem", "Ipsum dolor", "Amet"],
  },

  capabilities: {
    lines: ["I design the experience.", "And the intelligence", "behind it."],
    drift: [-4, 4, -4],
    disciplines: [
      {
        title: "Product design",
        items: [
          { title: "Lorem Ipsum", description: "Dolor sit amet consectetur." },
          { title: "Adipiscing Elit", description: "Sed do eiusmod tempor incididunt ut labore." },
          { title: "Magna Aliqua", description: "Ut enim ad minim veniam." },
          { title: "Quis Nostrud", description: "Exercitation ullamco laboris nisi ut aliquip." },
          { title: "Duis Aute", description: "Irure dolor in reprehenderit." },
        ],
      },
      {
        title: "Intelligence engineering",
        items: [
          { title: "Velit Esse", description: "Cillum dolore eu fugiat nulla." },
          { title: "Excepteur Sint", description: "Occaecat cupidatat non proident sunt in." },
          { title: "Culpa Officia", description: "Deserunt mollit anim id est." },
          { title: "Laborum Sed", description: "Ut perspiciatis unde omnis iste natus." },
          { title: "Error Sit", description: "Voluptatem accusantium doloremque laudantium." },
        ],
      },
    ],
  },

  about: {
    lines: ["Every lorem", "ipsum dolor", "sit amet."],
    paragraph:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    tagline: "Lorem ipsum. Dolor sit amet.",
  },

  contact: {
    lines: ["Lorem ipsum", "dolor sit", "amet", "consectetur?"],
    cta: "Let's talk.",
    email: "hello@example.com",
    untangleHint: "Pull to untangle",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/" },
      { label: "GitHub", href: "https://github.com/" },
      { label: "Email", href: "mailto:hello@example.com" },
    ],
  },
};
