import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectOne: Project = {
  ...loremStudy,
  slug: "curo",
  number: "01",
  title: "Curo",
  category: "Lorem Ipsum",
  statement: "An agentic system project orchestrating multiple AI agents with defined roles and seamless handoffs",
  pitch: {
    heading: "A Digital Service Innovation project",
    text: "CURO is one place where brands, creators and agencies work together.",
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
