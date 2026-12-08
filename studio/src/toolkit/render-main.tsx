import * as React from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { EFFECT_BY_ID, type StackItem } from "./effects";
import { StackView } from "./effect-view";
import { effectsSettled, frames } from "./ready";

declare global {
  interface Window {
    __fundoReady?: boolean;
    __fundoSeek?: (ms: number) => Promise<void>;
  }
}

type Job = { stack: StackItem[]; width: number; height: number };

function shift(stack: StackItem[], ms: number): StackItem[] {
  return stack.map((s) => {
    const def = EFFECT_BY_ID[s.effect];
    if (!def?.animated) return s;
    const speed = Number(s.params.speed ?? def.brand.speed ?? 1) || 1;
    return { ...s, params: { ...s.params, frame: Number(s.params.frame ?? 0) + ms * speed } };
  });
}

function Page({ job }: { job: Job }) {
  const [t, setT] = React.useState(0);
  React.useEffect(() => {
    window.__fundoSeek = async (ms) => {
      flushSync(() => setT(ms));
      await frames(2);
    };
    Promise.all([document.fonts.ready, effectsSettled()])
      .then(() => frames(4))
      .then(() => {
        window.__fundoReady = true;
      });
  }, []);
  return (
    <div style={{ width: job.width, height: job.height, position: "relative" }}>
      <StackView stack={shift(job.stack, t)} />
    </div>
  );
}

const id = new URLSearchParams(window.location.search).get("job") ?? "";
const job = (await fetch(`/api/effects/job?id=${id}`).then((r) => r.json())) as Job;
createRoot(document.getElementById("root")!).render(<Page job={job} />);
