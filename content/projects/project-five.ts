import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectFive: Project = {
  ...loremStudy,
  slug: "consectetur",
  number: "05",
  title: "Consect",
  category: "Tempor Incididunt",
  statement: "Lorem conversations become structured ipsum that teams can use.",
  theme: "light",
  world: "cards",
  map: {
    nodes: [
      { kind: "source", title: "Lorem ipsum" },
      { kind: "list", title: "Dolor sit amet", rows: ["Lorem", "Ipsum", "Dolor"] },
      { kind: "page", title: "Consectetur" },
    ],
    caption: "Product map / lorem ipsum + dolor sit amet",
  },
};
