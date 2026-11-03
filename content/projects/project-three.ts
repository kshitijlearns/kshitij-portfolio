import type { Project } from "../types";

export const projectThree: Project = {
  slug: "project-three",
  number: "03",
  title: "[Project title three]",
  category: "[Category — e.g. Research & Strategy]",
  year: "[YYYY]",
  summary: "[One-line project summary — what it is and who it's for.]",

  diagram: [
    { label: "Listen", detail: "[Interviews]" },
    { label: "Synthesise", detail: "[Themes]" },
    { label: "Frame", detail: "[Opportunities]" },
    { label: "Prototype", detail: "[Concepts]" },
    { label: "Test", detail: "[Validate]" },
    { label: "Roadmap", detail: "[Decide]" },
  ],

  meta: {
    role: "[Your role on the project]",
    scope: "[Timeline · Team size · Platform]",
    responsibilities: ["[Responsibility]", "[Responsibility]", "[Responsibility]", "[Responsibility]"],
  },

  overview: {
    heading: "[An overview headline that frames the project.]",
    body: [
      "[A paragraph describing the product, the context, and why the project existed.]",
      "[Optional second paragraph with additional context about the team or timeline.]",
    ],
  },

  problem: {
    heading: "[The problem in one sentence.]",
    body: [
      "[Describe the user or business problem. What was broken, slow, or missing? Who felt it most?]",
      "[Optional: what had been tried before, and why it didn't work.]",
    ],
  },

  define: {
    heading: "[How we defined success]",
    intro: "[A sentence introducing the principles that guided the work.]",
    principles: [
      { title: "[Principle one]", description: "[What this principle means and why it mattered.]" },
      { title: "[Principle two]", description: "[What this principle means and why it mattered.]" },
      { title: "[Principle three]", description: "[What this principle means and why it mattered.]" },
    ],
  },

  structure: {
    heading: "[The system at a glance]",
    intro: "[A sentence explaining how the pieces fit together.]",
    steps: [
      { label: "[Step]", detail: "[Short detail]" },
      { label: "[Step]", detail: "[Short detail]" },
      { label: "[Step]", detail: "[Short detail]" },
      { label: "[Step]", detail: "[Short detail]" },
    ],
    caption: "[Caption line summarising the pipeline above.]",
  },

  decisions: {
    heading: "[Key decisions]",
    items: [
      {
        title: "[Decision one title]",
        thinking: "[What you were weighing, the constraints and the options considered.]",
        decision: "[What you chose to do.]",
        result: "[What happened as a result.]",
      },
      {
        title: "[Decision two title]",
        thinking: "[What you were weighing, the constraints and the options considered.]",
        decision: "[What you chose to do.]",
        result: "[What happened as a result.]",
      },
    ],
  },

  solution: {
    heading: "[The solution]",
    journeys: [
      {
        title: "[Journey one — e.g. First-time setup]",
        intro: "[Introduce this journey and who it serves.]",
        layout: "steps",
        items: [
          { title: "[Step]", description: "[What the user does / sees.]" },
          { title: "[Step]", description: "[What the user does / sees.]" },
          { title: "[Step]", description: "[What the user does / sees.]" },
        ],
      },
      {
        title: "[Journey two — e.g. Everyday use]",
        intro: "[Introduce this journey and who it serves.]",
        layout: "cards",
        items: [
          { title: "[Feature]", description: "[Describe the feature or screen.]" },
          { title: "[Feature]", description: "[Describe the feature or screen.]" },
          { title: "[Feature]", description: "[Describe the feature or screen.]" },
          { title: "[Feature]", description: "[Describe the feature or screen.]" },
        ],
      },
    ],
  },

  outcome: {
    heading: "[Outcome & impact]",
    body: ["[A paragraph about what shipped, how it was received and what changed.]"],
    learnings: [
      { title: "[Learning one]", description: "[What you learned and how you'd apply it.]" },
      { title: "[Learning two]", description: "[What you learned and how you'd apply it.]" },
      { title: "[Learning three]", description: "[What you learned and how you'd apply it.]" },
    ],
  },

  success: {
    heading: "[Success criteria]",
    metrics: [
      { value: "[00%]", label: "[Metric label]", description: "[What this number measures.]" },
      { value: "[0×]", label: "[Metric label]", description: "[What this number measures.]" },
      { value: "[00]", label: "[Metric label]", description: "[What this number measures.]" },
    ],
  },
};
