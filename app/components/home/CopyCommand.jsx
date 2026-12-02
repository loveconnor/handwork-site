"use client";

import { useState } from "react";
import { Copy, Check } from "honestui/icons";

// A one-line command in a pill, with a button that copies it.
export default function CopyCommand({ command, className = "" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className={`hw-command ${className}`}>
      <code><span aria-hidden="true">$ </span>{command}</code>
      <button type="button" onClick={copy} aria-label={copied ? "Copied" : `Copy ${command}`}>
        {copied ? <Check size={15} strokeWidth={1.75} aria-hidden="true" focusable="false" /> : <Copy size={15} strokeWidth={1.75} aria-hidden="true" focusable="false" />}
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Command copied." : ""}</span>
    </div>
  );
}
