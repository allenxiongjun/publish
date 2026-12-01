(() => {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window)) return;

  // Play the editorial statement and image reveal once as they enter view.
  const moments = [
    ["#moon .moon-heading", "studio-arriving"],
    ["#dream .dream-stage", "studio-arriving-media"],
    ["body.studio-site .work-grid .work:first-child", "studio-arriving-media"],
    ["body.studio-site .about-portrait", "studio-arriving-media"],
    ["body.studio-site .wd-media", "studio-arriving-media"],
  ];
  const targets = new Map();
  for (const [selector, className] of moments) {
    const target = document.querySelector(selector);
    if (target) targets.set(target, className);
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) entry.target.classList.add(targets.get(entry.target));
    }
  }, { rootMargin: "0px 0px -12% 0px" });
  for (const target of targets.keys()) observer.observe(target);
})();
