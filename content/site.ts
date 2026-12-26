import type { SiteContent } from "./types";

/**
 * Site-wide copy. Everything is lorem ipsum placeholder text — replace it.
 */
export const site: SiteContent = {
  name: "Kshitij",
  initials: "KS",
  metadata: {
    title: "Kshitij — Product Designer",
    description: "A product designer working across digital experiences and intelligent systems.",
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

  capabilities: {
    lines: ["From the interface", "to the architecture", "behind it."],
    drift: [-4, 4, -4],
    disciplines: [
      {
        title: "Product design",
        items: [
          { title: "Product Strategy", description: "Find the right problem to solve." },
          { title: "UX Research", description: "Understand people before shaping solutions." },
          { title: "Interaction Design", description: "Make every action feel clear and natural." },
          { title: "Design Systems", description: "Build consistency that grows with the product." },
          { title: "Prototyping", description: "Make ideas tangible. Test what matters." },
        ],
      },
      {
        title: "Intelligence engineering",
        items: [
          { title: "System Logic", description: "Build the intelligence behind the product." },
          { title: "Agentic Systems", description: "Multi agent orchestration with clear roles and handoffs." },
          { title: "MCP", description: "Connect models to the tools they need." },
          { title: "RAG", description: "Ground responses in relevant knowledge." },
          {
            title: "XR Development",
            description: "Implementing interaction logic and integrating immersive technologies to build functional VR applications.",
          },
        ],
      },
    ],
  },

  about: {
    lines: ["From what", "people need", "to what", "feels right."],
    drift: [-4, 4, -4, 4],
    paragraph:
      "Every product carries a human imprint. Mine comes from understanding people, shaping how things feel, and building the systems that make them work.",
    tagline: "Product designer. Curious builder.",
  },

  contact: {
    lines: ["Got something", "you can’t", "figure out?"],
    cta: "Let's talk.",
    email: "hello@example.com",
    untangleHint: "Pull to untangle",
    socials: [
      { label: "LinkedIn", href: "https://www.linkedin.com/" },
      { label: "GitHub", href: "https://github.com/" },
      { label: "Email", href: "mailto:hello@example.com" },
    ],
    // The dialog that opens from "Let's talk."
    talk: {
      title: ["Let's", "talk."],
      subtitle: ["A problem, an idea,", "a possibility."],
      nameLabel: "Your name",
      namePlaceholder: "Your name",
      emailLabel: "Your email",
      emailPlaceholder: "you@example.com",
      messageLabel: "What's on your mind?",
      messagePlaceholder: "A problem, an idea, or something you're figuring out.",
      send: "Send message",
      subject: "Let's talk",
      close: "Close",
    },
  },
};
