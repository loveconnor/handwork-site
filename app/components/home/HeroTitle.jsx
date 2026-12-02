"use client";

import { useEffect, useState } from "react";

// The headline works. The o in "coding" is a run button: press it and the
// line below runs the tests again, the ring fills, and the result comes in.
// It runs once on its own when the page opens. With reduced motion it starts
// finished and changes state without the spin.

const RUN_MS = 1700;

function Word({ children }) {
  return <span className="hw-word"><span>{children}</span></span>;
}

export default function HeroTitle() {
  const [state, setState] = useState("idle");

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setState("done"); return undefined; }
    const start = setTimeout(() => setState("running"), 900);
    return () => clearTimeout(start);
  }, []);

  useEffect(() => {
    if (state !== "running") return undefined;
    const finish = setTimeout(() => setState("done"), RUN_MS);
    return () => clearTimeout(finish);
  }, [state]);

  const run = () => setState((current) => (current === "running" ? current : "running"));
  const result = state === "running" ? "running..." : state === "done" ? "3 passed" : "waiting";

  return (
    <h1 id="hero-title" className="lp-title">
      <span className="sr-only">The coding agent that does the handwork.</span>
      <span className="hw-line" aria-hidden="true">
        <Word>The</Word>{" "}
      </span>
      <span className="hw-glue">
      <span aria-hidden="true"><Word>c</Word></span>
      <button type="button" className="hw-run" data-state={state} onClick={run} aria-label={state === "running" ? "Running the tests" : "Run the tests again"}>
        <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          <circle className="hw-run-track" cx="50" cy="50" r="38" />
          <circle className="hw-run-arc" cx="50" cy="50" r="38" pathLength="100" />
          <path className="hw-run-check" d="M33 51 L45 63 L68 38" pathLength="100" />
          <path className="hw-run-play" d="M43 35 L66 50 L43 65 Z" />
        </svg>
      </button>
      <span aria-hidden="true"><Word>ding</Word></span>
      </span>
      <span className="hw-line hw-line-1" aria-hidden="true">
        {" "}<Word>agent</Word>
        <code className="hw-title-code">{"$ npm test\n"}<mark key={result} data-result={state}>{result}</mark></code>
      </span>
      <span className="hw-line hw-line-2" aria-hidden="true">
        <Word>that</Word> <Word>does</Word> <Word>the</Word> <Word>handwork.</Word>
      </span>
    </h1>
  );
}
