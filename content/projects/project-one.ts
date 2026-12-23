import type { Project } from "../types";
import { loremStudy } from "./_lorem";

export const projectOne: Project = {
  ...loremStudy,
  slug: "curo",
  number: "01",
  title: "Curo",
  category: "Agentic AI",
  statement: "A multi-user agentic platform that orchestrates multiple AI agents with defined roles, LLM API integrations, and seamless handoffs to connect different stakeholders and address their individual needs.",
  summary:
    "An AI-driven system that helps agencies match brands with the right creators and run campaigns planned, tested, and delivered on top of genuine audience insights instead of guesswork",
  tagline: { lead: "Aligning", big: ["Creators", "& Brands"], rest: ["through real", "audience behaviour"] },
  overview: {
    heading: "Results arrive after the money is gone.",
    copy: "The **influencer marketing ecosystem** largely runs on guesswork. **Brands** invest without clear ROI, **Agencies** struggle to match the right creators, and **Creators** produce content without fully understanding audience needs. As a result, performance is only known after posting the content by which time budget and effort are already spent.",
  },
  pitch: {
    heading: "A Digital Service Innovation",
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
  },
};
