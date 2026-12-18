// Keep the cloud passage and #about anchor stable even if WebGL is unavailable.
function step(t: number, from: number, to: number) {
  const x = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

export function updateApproach(section: HTMLElement, height: number) {
  const bounds = section.getBoundingClientRect();
  const progress =
    section.dataset.moving === "true"
      ? Math.max(0, Math.min(1, -bounds.top / Math.max(1, bounds.height - height)))
      : 1;
  const entry = 1 - step(progress, 0.41, 0.99);
  const descending = String(progress < 0.84);
  if (section.dataset.descending !== descending) section.dataset.descending = descending;
  section.toggleAttribute("data-cue", progress < 0.2);
  const style = section.style;
  style.setProperty("--cue", String(1 - step(progress, 0.06, 0.28)));
  style.setProperty("--entry", String(entry));
  style.setProperty("--clouds", String(step(progress, 0.22, 0.84)));
  style.setProperty("--sky", String(1 - step(progress, 0.34, 0.61)));
  style.setProperty("--labels", String(step(progress, 0.76, 0.98)));
  return { progress, entry };
}
