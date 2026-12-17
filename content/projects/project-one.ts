import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectOne: Project = {
  ...loremStudy,
  slug: "curo",
  number: "01",
  title: "Curo",
  category: "Lorem Ipsum",
  statement: "CURO is one place where brands, creators and agencies work together.",
  pitch: {
    heading: "A multi-agent creator studio",
    text: "Multiple AI agents that work together to help you plan, record and grow your content.",
  },
  theme: "light",
  world: "blueprint",
  map: {
    nodes: [
      { kind: "source", title: "Lorem ipsum" },
      { kind: "list", title: "Dolor sit amet", rows: ["Lorem", "Ipsum", "Dolor"] },
      { kind: "page", title: "Consectetur" },
    ],
    caption: "Product map / lorem ipsum + dolor sit amet",
  },
};
