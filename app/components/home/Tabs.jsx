"use client";

import { Children, useState } from "react";

// Big word tabs over a set of panels. Panels are rendered on the server and
// passed in as children; only the chosen one is shown.
export default function Tabs({ labels, label, children, className = "" }) {
  const [active, setActive] = useState(0);
  const panels = Children.toArray(children);
  return (
    <div className={`hw-tabs ${className}`}>
      <div className="hw-bigtabs" role="tablist" aria-label={label}>
        {labels.map((name, i) => (
          <button key={name} type="button" role="tab" id={`${label}-tab-${i}`.replace(/\s+/g, "-").toLowerCase()} aria-selected={active === i} aria-controls={`${label}-panel-${i}`.replace(/\s+/g, "-").toLowerCase()} tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(event) => {
              const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              const next = (active + step + labels.length) % labels.length;
              setActive(next);
              event.currentTarget.parentElement.children[next].focus();
            }}>
            {name}
          </button>
        ))}
      </div>
      {panels.map((panel, i) => (
        <div key={i} role="tabpanel" id={`${label}-panel-${i}`.replace(/\s+/g, "-").toLowerCase()} aria-labelledby={`${label}-tab-${i}`.replace(/\s+/g, "-").toLowerCase()} hidden={active !== i} className="hw-tabpanel">
          {panel}
        </div>
      ))}
    </div>
  );
}
