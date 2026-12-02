"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "honestui/icons";

// The demo film, steered by its own chapter names. The big words are tabs:
// choosing one jumps the video to that scene, and while it plays the tab
// follows along. Scene times match scripts/hero-film/film.html.
const scenes = [
  { name: "Terminal", at: 2.2, body: "Describe the change. Handwork reads the code, makes the fix, and runs your tests." },
  { name: "Desktop", at: 10.6, body: "The conversation and the code changes, side by side." },
  { name: "Phone", at: 18.0, body: "The same session and the same diff, in your pocket." },
  { name: "Everywhere", at: 23.8, body: "One coding agent for your terminal, desktop, and phone." },
];

function sceneAt(time) {
  let index = 0;
  scenes.forEach((scene, i) => { if (time >= scene.at - 0.05) index = i; });
  return index;
}

export default function Showcase() {
  const video = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = video.current;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (!reduce.matches) el.play().catch(() => {});
    const onTime = () => setActive(sceneAt(el.currentTime));
    const onReduce = () => { if (reduce.matches) el.pause(); };
    el.addEventListener("timeupdate", onTime);
    reduce.addEventListener("change", onReduce);
    return () => { el.removeEventListener("timeupdate", onTime); reduce.removeEventListener("change", onReduce); };
  }, []);

  const go = (index) => {
    const i = (index + scenes.length) % scenes.length;
    const el = video.current;
    setActive(i);
    el.currentTime = scenes[i].at + 0.01;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) el.play().catch(() => {});
  };

  return (
    <div className="hw-show">
      <div className="hw-show-frame">
        <video
          ref={video}
          className="hero-demo-video"
          width="1600"
          height="1080"
          muted
          loop
          playsInline
          controls
          preload="metadata"
          poster="/media/handwork-hero-poster.jpg"
          aria-label="Handwork terminal, desktop, and phone demo: fixing failing tests and reviewing the diff"
        >
          <source src="/media/handwork-hero.mp4" type="video/mp4" />
          <a href="/media/handwork-hero.mp4">Watch the Handwork demo</a>
        </video>
      </div>
      <div className="hw-show-bar">
        <p>{scenes[active].body}</p>
        <div className="hw-show-arrows">
          <button type="button" onClick={() => go(active - 1)} aria-label="Previous scene"><ArrowLeft size={16} strokeWidth={1.75} aria-hidden="true" focusable="false" /></button>
          <button type="button" onClick={() => go(active + 1)} aria-label="Next scene"><ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" focusable="false" /></button>
        </div>
      </div>
      <div className="hw-bigtabs" role="group" aria-label="Jump to a scene">
        {scenes.map((scene, i) => (
          <button key={scene.name} type="button" aria-pressed={active === i} onClick={() => go(i)}>{scene.name}</button>
        ))}
      </div>
    </div>
  );
}
