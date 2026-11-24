"use client";

import { useEffect } from "react";

// Marks the sticky header as scrolled so the stylesheet can keep it open at
// rest and condense it into a floating bar once the page moves.

export default function HeaderState() {
  useEffect(() => {
    const header = document.querySelector(".site-header");
    if (!header) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      header.toggleAttribute("data-scrolled", window.scrollY > 4);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return null;
}
