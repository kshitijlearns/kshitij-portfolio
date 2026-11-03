import type { Project } from "../types";

/**
 * Shared lorem ipsum case-study body used by the placeholder projects.
 * When you write a real project, fill these fields in its own file instead
 * of spreading this object.
 */
export const loremStudy: Omit<
  Project,
  "slug" | "number" | "title" | "category" | "statement" | "theme" | "world" | "map"
> = {
  summary: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod.",
  meta: {
    role: "Lorem ipsum",
    scope: "Dolor sit amet + consectetur adipiscing",
    responsibilities: "Lorem ipsum / Dolor sit / Amet consectetur / Adipiscing elit",
  },
  overview: {
    heading: "Lorem ipsum dolor sit amet consectetur.",
    copy: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  },
  problem: {
    heading: "Lorem ipsum dolor sit amet, consectetur adipiscing.",
    copy: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  },
  define: {
    heading: "Lorem ipsum dolor sit amet elit.",
    copy: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.",
    notes: [
      { title: "Lorem ipsum, not dolor", description: "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit." },
      { title: "Consectetur adipiscing", description: "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet." },
      { title: "Sed do before eiusmod", description: "Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis." },
    ],
  },
  structure: {
    heading: "Lorem ipsum to dolor sit amet.",
    copy: "Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur, vel illum qui dolorem eum fugiat quo voluptas nulla pariatur.",
    steps: ["Lorem + ipsum", "Dolor", "Sit amet", "Consectetur", "Adipiscing elit", "Sed do"],
    caption: "Lorem ipsum → dolor sit → amet → consectetur",
  },
  decisions: {
    heading: "Lorem ipsum dolor sit amet.",
    items: [
      {
        title: "Lorem ipsum, several dolor sit.",
        thinking: "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti.",
        decision: "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat.",
        result: "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet.",
      },
    ],
  },
  solution: {
    heading: "Lorem ipsum dolor a useful sit amet.",
    journeys: [
      {
        title: "Lorem ipsum isn't a dolor sit.",
        copy: "Itaque earum rerum hic tenetur a sapiente delectus, ut aut reiciendis voluptatibus maiores alias consequatur.",
        notes: [
          { title: "Lorem ipsum dolor", description: "Similique sunt in culpa qui officia deserunt mollitia animi, id est laborum." },
          { title: "Consectetur adipiscing", description: "Et harum quidem rerum facilis est et expedita distinctio." },
          { title: "Sed do eiusmod", description: "Nam libero tempore, cum soluta nobis est eligendi optio." },
        ],
      },
      {
        title: "Lorem the ipsum, keep the dolor.",
        copy: "Omnis voluptas assumenda est, omnis dolor repellendus. Temporibus autem quibusdam et aut officiis debitis.",
        flow: { steps: ["Lorem", "Ipsum", "Dolor", "Sit amet"], caption: "Lorem journey / ipsum dolor → sit amet" },
        notes: [{ title: "Lorem ipsum or dolor sit", description: "Ut aut reiciendis voluptatibus maiores alias consequatur aut perferendis doloribus asperiores repellat." }],
      },
    ],
  },
  outcome: {
    heading: "Lorem ipsum dolor before sit amet.",
    copy: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    notes: [
      { title: "Lorem with a dolor", description: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore." },
      { title: "What I lorem", description: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum." },
    ],
  },
  success: {
    heading: "Lorem ipsum: dolor sit amet, not consectetur.",
    copy: "Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor.",
    metrics: [
      { label: "Lorem ipsum", value: "≥95%", description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do." },
      { label: "Dolor sit", value: "0", description: "Ut enim ad minim veniam, quis nostrud exercitation ullamco." },
      { label: "Amet consectetur", value: "≤5 min", description: "Duis aute irure dolor in reprehenderit in voluptate." },
    ],
  },
};
