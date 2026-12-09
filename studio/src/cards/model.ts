import type { Adjust } from "@/toolkit/adjust";
import type { EffectParams, StackItem } from "@/toolkit/effects";
import type { LogoVariant } from "@/posts/model";

export type CardVisual =
  | { kind: "none" }
  | { kind: "effect"; effect: string; params: EffectParams }
  | { kind: "screen"; screen: string }
  | { kind: "photo"; src: string; adjust?: Adjust }
  | { kind: "icon"; icon: string }
  | { kind: "logo"; variant: LogoVariant }
  | { kind: "number"; value: string };

export type Card = {
  id: string;
  eyebrow?: string;
  title: string;
  text: string;
  visual: CardVisual;
  tone?: "destaque";
};

export type Pattern = "fluxo" | "pilares" | "numeros" | "bento";
export type Theme = "escuro" | "claro";

export type CardsDoc = {
  id: string;
  name: string;
  pattern: Pattern;
  theme: Theme;
  eyebrow: string;
  title: string;
  subtitle: string;
  logo: boolean;
  canvas?: "tema" | "transparente";
  background?: { effect: string; params: EffectParams; stack?: StackItem[] };
  cards: Card[];
  audience?: "paciente" | "medico" | "empresa";
  updatedAt: string;
};

export type CardFormat = { id: string; label: string; width: number; height: number; note: string };

export const CARD_FORMATS: CardFormat[] = [
  { id: "slide", label: "Slide 16:9", width: 1920, height: 1080, note: "Apresentações e deck" },
  { id: "feed", label: "Feed 4:5", width: 1080, height: 1350, note: "Post e carrossel" },
  { id: "square", label: "Quadrado 1:1", width: 1080, height: 1080, note: "Post quadrado e LinkedIn" },
  { id: "story", label: "Story 9:16", width: 1080, height: 1920, note: "Stories e Reels" },
];

export const FORMAT_BY_ID = Object.fromEntries(CARD_FORMATS.map((f) => [f.id, f])) as Record<string, CardFormat>;

export const PATTERNS: { id: Pattern; label: string; note: string }[] = [
  { id: "fluxo", label: "Fluxo", note: "Passo a passo numerado, tela ou ícone em cima, texto embaixo, setas entre os cards" },
  { id: "pilares", label: "Pilares", note: "Cards de efeito em sangria, ícone em vidro, título forte embaixo" },
  { id: "numeros", label: "Números", note: "Um número grande por card, com rótulo e contexto" },
  { id: "bento", label: "Bento", note: "Um card grande e os outros menores, mistura tela, efeito e texto" },
];

export const VISUAL_KINDS: { id: CardVisual["kind"]; label: string }[] = [
  { id: "screen", label: "Tela do app" },
  { id: "effect", label: "Efeito" },
  { id: "icon", label: "Ícone" },
  { id: "photo", label: "Foto" },
  { id: "number", label: "Número" },
  { id: "logo", label: "Logo" },
  { id: "none", label: "Nenhum" },
];

export function newCard(i: number, kind: CardVisual["kind"] = "icon"): Card {
  return { id: `c${Math.random().toString(36).slice(2, 7)}`, eyebrow: String(i + 1).padStart(2, "0"), title: "Título do card", text: "Uma frase curta explicando o passo.", visual: defaultVisual(kind) };
}

export function defaultVisual(kind: CardVisual["kind"]): CardVisual {
  switch (kind) {
    case "effect":
      return { kind, effect: "meshGradient", params: {} };
    case "screen":
      return { kind, screen: "client-home--default" };
    case "photo":
      return { kind, src: "assets/posts/photos/avo-neta.jpg" };
    case "icon":
      return { kind, icon: "Heartbeat" };
    case "logo":
      return { kind, variant: "symbolWhite" };
    case "number":
      return { kind, value: "24h" };
    default:
      return { kind: "none" };
  }
}

export function blankDoc(id: string, name: string, pattern: Pattern): CardsDoc {
  const n = pattern === "pilares" ? 3 : 4;
  return {
    id,
    name,
    pattern,
    theme: "escuro",
    eyebrow: "Viva Mais",
    title: name,
    subtitle: "",
    logo: true,
    cards: Array.from({ length: n }, (_, i) => newCard(i, pattern === "pilares" ? "effect" : pattern === "numeros" ? "number" : "icon")),
    updatedAt: new Date().toISOString(),
  };
}
