"use client";

import { useEffect } from "react";

const MAX_STRAY_LINES = 2;
/** Space under the last line of text, so box and text end level. */
const BOTTOM_TRIM = 6;
/** Fill designs, biggest first. */
const FILL_SIZES = ["md-fill-hero", "md-fill-lg"];

/**
 * Text wraps around a side box (.md-l / .md-r). When only 1 or 2 lines would
 * spill underneath the box, keep the paragraph in its own column instead, and
 * stretch the box to the paragraph's height so no empty space sits below it.
 * Line counts depend on screen width, so this is measured rather than CSS.
 */
function fillColumn(box: HTMLElement, p: HTMLElement) {
  const height = p.getBoundingClientRect().bottom - box.getBoundingClientRect().top - BOTTOM_TRIM;
  if (box.getBoundingClientRect().height >= height) return;
  // Tall boxes get their own design (one giant lead stat). Step down until it fits.
  box.classList.add("md-fill");
  const title = box.querySelector<HTMLElement>("b");
  for (const size of FILL_SIZES) {
    box.classList.add(size);
    const titleFits = !title || title.scrollWidth <= title.clientWidth;
    if (titleFits && box.getBoundingClientRect().height <= height) break;
    box.classList.remove(size);
  }
  box.style.minHeight = `${height}px`;
}

function fixStrayLines() {
  const boxes = document.querySelectorAll<HTMLElement>(
    ".matchday-callouts > .md-l, .matchday-callouts > .md-r",
  );
  boxes.forEach((box) => {
    const p = box.nextElementSibling;
    if (!(p instanceof HTMLParagraphElement)) return;
    p.style.display = "";
    box.style.minHeight = "";
    box.classList.remove("md-fill", ...FILL_SIZES);

    const boxStyle = getComputedStyle(box);
    if (boxStyle.float === "none") return;
    const boxBottom = box.getBoundingClientRect().bottom + parseFloat(boxStyle.marginBottom);
    const lineHeight = parseFloat(getComputedStyle(p).lineHeight);
    const strayLines = Math.floor((p.getBoundingClientRect().bottom - boxBottom) / lineHeight);

    if (strayLines >= 1 && strayLines <= MAX_STRAY_LINES) {
      p.style.display = "flow-root";
      // Photos keep their own shape.
      if (box.tagName !== "FIGURE") fillColumn(box, p);
    }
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
