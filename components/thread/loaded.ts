/** Fires `cb` once the intro loader has finished (immediately if it already has). */
export function onLoaderDone(cb: () => void): () => void {
  if (document.documentElement.dataset.loaded === "1") {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener("loader:done", handler, { once: true });
  return () => window.removeEventListener("loader:done", handler);
}

export function markLoaderDone() {
  document.documentElement.dataset.loaded = "1";
  window.dispatchEvent(new Event("loader:done"));
}
