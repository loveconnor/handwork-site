// Adapted from Honest AI registry/ai/prose-code-block.tsx (MIT).
// Code examples with copy feedback, light syntax highlighting, and a compact
// single-line layout for install commands.
"use client";

import * as React from "react";
import { Check as CheckIcon, Copy as CopyIcon } from "honestui/icons";
import { cn } from "@/lib/utils";
import { tokenize, languageNames } from "./highlight";

export const defaultProseCodeBlockLabels = {
  copy: "Copy code",
  copied: "Copied",
  copyFailed: "Copy failed"
};
const COPIED_MILLISECONDS = 1500;

function ProseCodeBlock({ label, code, language = "text", compact = false, labels: labelsProp, className, ...props }) {
  const labels = { ...defaultProseCodeBlockLabels, ...labelsProp };
  const [copyState, setCopyState] = React.useState("idle");
  const resetTimer = React.useRef(undefined);
  React.useEffect(() => () => window.clearTimeout(resetTimer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setCopyState("idle"), COPIED_MILLISECONDS);
  };
  const lines = code.split("\n");
  // Shell commands get a "$" prompt in a gutter outside <code>, so copying and
  // reading the code never include it.
  const prompts = language === "shell" && lines.map((line) => (line.trim() && !line.trim().startsWith("#") ? "$" : ""));
  const copyButton = (
    <button type="button" className="code-block-copy" data-state={copyState} aria-label={labels.copy} onClick={() => void copy()}>
      {copyState === "copied" ? <CheckIcon size={15} strokeWidth={1.75} aria-hidden="true" /> : <CopyIcon size={15} strokeWidth={1.75} aria-hidden="true" />}
    </button>
  );
  return (
    <figure data-slot="prose-code-block" className={cn("code-block not-prose", compact && "is-compact", className)} {...props}>
      {compact ? <figcaption className="sr-only">{label}</figcaption> : (
        <figcaption className="code-block-head">
          <span className="code-block-label">{label}</span>
          <span className="code-block-lang">{languageNames[language] ?? language}</span>
          {copyButton}
        </figcaption>
      )}
      <div className="code-block-body">
        <pre tabIndex={0} aria-label={label}>
          {prompts && <span className="code-block-gutter" aria-hidden="true">{prompts.join("\n")}</span>}
          <code>
            {lines.map((line, index) => (
              <React.Fragment key={index}>
                {tokenize(line, language).map(([type, text], i) => (type ? <span key={i} className={`tk-${type}`}>{text}</span> : <React.Fragment key={i}>{text}</React.Fragment>))}
                {index < lines.length - 1 ? "\n" : null}
              </React.Fragment>
            ))}
          </code>
        </pre>
        {compact && copyButton}
      </div>
      <span role="status" className="sr-only">
        {copyState === "copied" ? labels.copied : copyState === "failed" ? labels.copyFailed : ""}
      </span>
      {copyState === "failed" && <p className="code-block-error">{labels.copyFailed}</p>}
    </figure>
  );
}
export { ProseCodeBlock };
