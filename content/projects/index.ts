import type { Project } from "../types";
import { projectOne } from "./project-one";
import { projectTwo } from "./project-two";
import { projectThree } from "./project-three";
import { projectFour } from "./project-four";
import { projectFive } from "./project-five";
import { projectSix } from "./project-six";

/**
 * The order here is the order on the home page and the "Next project" chain.
 * To add a project: copy a project file, change its slug, import it and add it below.
 */
export const projects: Project[] = [projectOne, projectTwo, projectThree, projectFour, projectFive, projectSix];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** The project after `slug`, wrapping back to the first. */
export function getNextProject(slug: string): Project {
  const i = projects.findIndex((p) => p.slug === slug);
  return projects[(i + 1) % projects.length];
}
