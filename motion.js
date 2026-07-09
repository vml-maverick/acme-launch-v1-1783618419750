/**
 * Maverick motion — scroll reveals + scrollytelling.
 *
 * CONVENTION: elements marked `data-reveal` (or inside `[data-reveal-group]`)
 * fade in and rise from below as they enter the viewport — ALWAYS, unless the
 * element opts out with `data-reveal="off"`. This is the house default; the
 * scaffold applies it to section content automatically.
 *
 * Respects prefers-reduced-motion: reduced users get instant, no transform.
 * Vanilla JS, no deps — Astro ships it as a static file.
 */
(() => {
  "use strict";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── Scroll reveals ────────────────────────────────────────────────────
  const revealTargets = () => {
    const out = new Set();
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      if (el.getAttribute("data-reveal") !== "off") out.add(el);
    });
    // Group helper: direct children of a [data-reveal-group] reveal in sequence.
    document.querySelectorAll("[data-reveal-group]").forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        if (child.getAttribute("data-reveal") === "off") return;
        child.classList.add("reveal");
        child.style.setProperty("--reveal-delay", `${Math.min(i * 60, 300)}ms`);
        out.add(child);
      });
    });
    return out;
  };

  const targets = revealTargets();
  targets.forEach((el) => el.classList.add("reveal"));

  if (reduced || !("IntersectionObserver" in window)) {
    // No motion: just show everything.
    targets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target); // reveal once, don't re-hide
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    targets.forEach((el) => io.observe(el));
  }

  // ── Scrollytelling ────────────────────────────────────────────────────
  // For each [data-scrolly]: as a .scrolly-step enters mid-viewport, activate it
  // and its matching .scrolly-panel (pinned visual). Reduced-motion: show first.
  document.querySelectorAll("[data-scrolly]").forEach((root) => {
    const steps = Array.from(root.querySelectorAll(".scrolly-step"));
    const panels = Array.from(root.querySelectorAll(".scrolly-panel"));
    if (!steps.length || !panels.length) return;

    const activate = (idx) => {
      steps.forEach((s, i) => s.classList.toggle("is-active", i === idx));
      panels.forEach((p, i) => p.classList.toggle("is-active", i === idx));
    };
    activate(0);

    if (reduced || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) activate(steps.indexOf(e.target));
        }
      },
      { threshold: 0.6, rootMargin: "-20% 0px -20% 0px" },
    );
    steps.forEach((s) => io.observe(s));
  });
})();
