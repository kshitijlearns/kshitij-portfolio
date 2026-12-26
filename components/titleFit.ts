/** Font-size factor that keeps long project titles on the page where they are set at a giant size. */
export const titleFit = (title: string) => Math.min(1, 5 / title.length);
