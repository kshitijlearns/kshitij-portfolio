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
  stakeholders: {
    heading: "Meet the key stakeholders of the ecosystem",
    note: "(primary)",
    people: [
      {
        figure: "brand",
        name: "Brands",
        need: "have a product they want people to know about but lack direct access to them.",
        left: "No way to predict performance before investment",
        right: "Poor ROI on campaign spend",
      },
      {
        figure: "agency",
        name: "Agencies",
        need: "bridge the gap by matching brands with creators and executing campaigns",
        left: "Difficulty in managing brands and creators simultaneously",
        right: "No reliable way to find the right creator match",
      },
      {
        figure: "creator",
        name: "Creator",
        need: "own audience trust and influence them through their voice",
        left: "Limited understanding of audience behavior",
        right: "Content fails to resonate with audience",
      },
    ],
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
