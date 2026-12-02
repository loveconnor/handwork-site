"use client";

import { useEffect, useRef, useState } from "react";

// The last line of the page names a kind of task. It turns once through the
// list while in view, then holds; pressing it shows the next one.
const TASKS = ["bug fix.", "failing test.", "refactor.", "new feature.", "question."];
const TURN_MS = 2200;

export default function StartLine() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [taken, setTaken] = useState(false);
  const running = visible && !taken && step < TASKS.length;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running || matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const t = setTimeout(() => setStep((s) => s + 1), TURN_MS);
    return () => clearTimeout(t);
  }, [running, step]);

  const name = TASKS[step % TASKS.length];
  return (
    <h2 id="start-title" className="hw-start-line" ref={ref}>
      Start with one{" "}
      <button type="button" className="hw-start-name" onClick={() => { setTaken(true); setStep((s) => s + 1); }} aria-label={`${name} Show another kind of task`}>
        <span key={step}>{name}</span>
      </button>
    </h2>
  );
}
