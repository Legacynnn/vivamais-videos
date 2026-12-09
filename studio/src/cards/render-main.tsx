import * as React from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { effectsSettled, frames } from "@/toolkit/ready";
import { FORMAT_BY_ID, type CardsDoc } from "./model";
import { CardScene } from "./scene";

declare global {
  interface Window {
    __cardsReady?: boolean;
  }
}

function Page({ doc, format }: { doc: CardsDoc; format: string }) {
  React.useEffect(() => {
    const images = () => [...document.images].map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined)));
    Promise.all([document.fonts.ready, ...images(), effectsSettled()])
      .then(() => frames(3))
      .then(() => Promise.all(images()))
      .then(() => frames(2))
      .then(() => {
        window.__cardsReady = true;
      });
  }, []);
  return <CardScene doc={doc} format={FORMAT_BY_ID[format] ?? FORMAT_BY_ID.slide} />;
}

const params = new URLSearchParams(window.location.search);
const doc = (await fetch(`/api/cards/${encodeURIComponent(params.get("id") ?? "")}`).then((r) => r.json())) as CardsDoc;
if (doc.canvas === "transparente") for (const el of [document.documentElement, document.body, document.getElementById("root")!]) el.style.setProperty("background", "transparent", "important");
createRoot(document.getElementById("root")!).render(<Page doc={doc} format={params.get("format") ?? "slide"} />);
