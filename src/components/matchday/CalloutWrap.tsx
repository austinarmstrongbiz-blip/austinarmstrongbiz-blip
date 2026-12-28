"use client";

import { useEffect } from "react";

const MAX_STRAY_LINES = 2;

/**
 * Text wraps around a side box (.md-l / .md-r). When only 1 or 2 lines would
 * spill underneath the box, keep the paragraph in its own column instead.
 * Line counts depend on screen width, so this is measured rather than CSS.
 */
function fixStrayLines() {
  const boxes = document.querySelectorAll<HTMLElement>(
    ".matchday-callouts > .md-l, .matchday-callouts > .md-r",
  );
  boxes.forEach((box) => {
    const p = box.nextElementSibling;
    if (!(p instanceof HTMLParagraphElement)) return;
    p.style.display = "";

    const boxStyle = getComputedStyle(box);
    if (boxStyle.float === "none") return;
    const boxBottom = box.getBoundingClientRect().bottom + parseFloat(boxStyle.marginBottom);
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight);
    const strayLines = Math.floor((p.getBoundingClientRect().bottom - boxBottom) / lineHeight);

    if (strayLines >= 1 && strayLines <= MAX_STRAY_LINES) p.style.display = "flow-root";
  });
}

export default function CalloutWrap() {
  useEffect(() => {
    // Boxes change size with the window and when their photos load.
    const observer = new ResizeObserver(fixStrayLines);
    document
      .querySelectorAll(".matchday-callouts, .matchday-callouts > :is(.md-l, .md-r)")
      .forEach((el) => observer.observe(el));
    document.fonts.ready.then(fixStrayLines);
    return () => observer.disconnect();
  }, []);
  return null;
}
