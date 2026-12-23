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
        pains: [
          {
            title: "Poor ROI on campaign spend",
            copy: "Brands invest in creator-led marketing campaigns but often struggle to generate sufficient engagement, conversions, and returns on their investment.",
          },
          {
            title: "Inability to predict campaign performance",
            copy: "Brands lack reliable ways to assess how a creator’s content will perform and resonate with their target audience before committing to a campaign.",
          },
        ],
      },
      {
        figure: "agency",
        name: "Agencies",
        need: "bridge the gap by matching brands with creators and executing campaigns",
        pains: [
          {
            title: "Difficulty in finding the right creator match",
            copy: "Agencies lack a reliable way to identify creators whose content, audience, and engagement align with a brand’s identity and campaign objectives.",
          },
          {
            title: "Complexity in managing multiple stakeholders",
            copy: "Agencies struggle to coordinate communication, campaign requirements, timelines, and deliverables while managing multiple brands and creators simultaneously.",
          },
        ],
      },
      {
        figure: "creator",
        name: "Creator",
        need: "own audience trust and influence them through their voice",
        pains: [
          {
            title: "Difficulty in creating content that resonates",
            copy: "Creators invest time and effort in producing content but often struggle to develop ideas that align with their audience’s interests and drive meaningful engagement.",
          },
          {
            title: "Limited understanding of audience behavior",
            copy: "Creators lack actionable insights into their audience’s preferences, consumption patterns, and changing interests, making informed content decisions difficult.",
          },
        ],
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
