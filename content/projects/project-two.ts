import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectTwo: Project = {
  ...loremStudy,
  slug: "ipsum",
  number: "02",
  title: "Ipsum",
  category: "Dolor Sit",
  statement: "Ipsum dolor sit amet and consectetur adipiscing to get it done.",
  theme: "dark",
  world: "assistant",
  map: {
    nodes: [
      { kind: "source", title: "Lorem ipsum" },
      { kind: "list", title: "Dolor sit amet", rows: ["Lorem", "Ipsum", "Dolor"] },
      { kind: "page", title: "Consectetur" },
    ],
    caption: "Product map / lorem ipsum + dolor sit amet",
  },
};
