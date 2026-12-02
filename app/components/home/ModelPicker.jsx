"use client";

import { useState } from "react";
import ProviderMark from "../ProviderMark";

// Provider names set as one large run of type. The chosen one is sewn solid
// and the card beside it shows how to connect it. Ollama runs on your own
// machine, so it needs no key.
export default function ModelPicker({ providers }) {
  const [chosen, setChosen] = useState(providers[1]);
  const local = chosen === "Ollama";
  return (
    <div className="hw-models">
      <div className="hw-models-names" role="group" aria-label="Model provider">
        {providers.map((name) => (
          <button key={name} type="button" aria-pressed={chosen === name} onClick={() => setChosen(name)}>
            <span className="hw-models-mark"><ProviderMark name={name} size={26} /></span>
            <span className="hw-models-name">{name}</span>
          </button>
        ))}
      </div>
      <div className="hw-models-card" aria-live="polite">
        <div className="hw-models-head">
          <span className="hw-models-logo" key={chosen}><ProviderMark name={chosen} size={30} /></span>
          <div>
            <p className="hw-models-title">{chosen}</p>
            <p className="hw-models-sub">{local ? "Runs on this machine. No key needed." : "Sign in with an API key or subscription."}</p>
          </div>
        </div>
        <pre className="hw-models-term">
          <span className="is-mute">{"> "}</span>{"/provider\n"}
          <span className="is-mute">{"  choose   "}</span><b>{chosen}</b>{"\n"}
          <span className="is-mute">{"  "}{local ? "server   " : "sign in  "}</span>{local ? "localhost" : "API key or subscription"}{"\n"}
          <span className="is-mute">{"> "}</span>{"/model\n"}
          <span className="is-mute">{"  pick a model and reasoning effort"}</span>
        </pre>
      </div>
    </div>
  );
}
