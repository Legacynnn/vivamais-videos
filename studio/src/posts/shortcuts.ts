export type CommandId =
  | "undo"
  | "redo"
  | "copy"
  | "cut"
  | "paste"
  | "duplicate"
  | "remove"
  | "selectAll"
  | "deselect"
  | "enter"
  | "nudge"
  | "nudgeFar"
  | "nextLayer"
  | "prevLayer"
  | "saveElement"
  | "forward"
  | "backward"
  | "front"
  | "back"
  | "group"
  | "ungroup"
  | "lock"
  | "hide"
  | "insertText"
  | "insertRect"
  | "insertImage"
  | "zoomIn"
  | "zoomOut"
  | "zoomReset"
  | "fit"
  | "pan"
  | "sheet";

export type Chord = { key: string; mod?: boolean; shift?: boolean | "any"; alt?: boolean };

export type ShortcutGroup = "Editar" | "Organizar" | "Inserir" | "Ver";

export type Shortcut = { id: CommandId; group: ShortcutGroup; label: string; keys: Chord[]; display: string; outside?: boolean };

const ARROWS = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];

export const SHORTCUTS: Shortcut[] = [
  { id: "undo", group: "Editar", label: "Desfazer", keys: [{ key: "z", mod: true }], display: "⌘Z" },
  { id: "redo", group: "Editar", label: "Refazer", keys: [{ key: "z", mod: true, shift: true }], display: "⌘⇧Z" },
  { id: "copy", group: "Editar", label: "Copiar", keys: [{ key: "c", mod: true }], display: "⌘C" },
  { id: "cut", group: "Editar", label: "Recortar", keys: [{ key: "x", mod: true }], display: "⌘X" },
  { id: "paste", group: "Editar", label: "Colar", keys: [], display: "⌘V", outside: true },
  { id: "duplicate", group: "Editar", label: "Duplicar", keys: [{ key: "d", mod: true }], display: "⌘D" },
  { id: "remove", group: "Editar", label: "Excluir", keys: [{ key: "Backspace" }, { key: "Delete" }], display: "⌫" },
  { id: "selectAll", group: "Editar", label: "Selecionar tudo", keys: [{ key: "a", mod: true }], display: "⌘A" },
  { id: "deselect", group: "Editar", label: "Tirar seleção", keys: [{ key: "Escape" }], display: "Esc" },
  { id: "enter", group: "Editar", label: "Editar texto ou reenquadrar foto", keys: [{ key: "Enter" }], display: "↵" },
  { id: "nudge", group: "Editar", label: "Mover 1 px", keys: ARROWS.map((key) => ({ key })), display: "← ↑ → ↓" },
  { id: "nudgeFar", group: "Editar", label: "Mover 10 px", keys: ARROWS.map((key) => ({ key, shift: true })), display: "⇧ + setas" },
  { id: "nextLayer", group: "Editar", label: "Próxima camada", keys: [{ key: "Tab" }], display: "⇥" },
  { id: "prevLayer", group: "Editar", label: "Camada anterior", keys: [{ key: "Tab", shift: true }], display: "⇧⇥" },
  { id: "saveElement", group: "Editar", label: "Salvar como elemento", keys: [{ key: "e", mod: true, shift: true }], display: "⌘⇧E" },
  { id: "forward", group: "Organizar", label: "Trazer para frente", keys: [{ key: "]", mod: true }], display: "⌘]" },
  { id: "backward", group: "Organizar", label: "Enviar para trás", keys: [{ key: "[", mod: true }], display: "⌘[" },
  { id: "front", group: "Organizar", label: "Trazer para o topo", keys: [{ key: "]", mod: true, alt: true }], display: "⌥⌘]" },
  { id: "back", group: "Organizar", label: "Enviar para o fundo", keys: [{ key: "[", mod: true, alt: true }], display: "⌥⌘[" },
  { id: "group", group: "Organizar", label: "Agrupar", keys: [{ key: "g", mod: true }], display: "⌘G" },
  { id: "ungroup", group: "Organizar", label: "Desagrupar", keys: [{ key: "g", mod: true, shift: true }], display: "⌘⇧G" },
  { id: "lock", group: "Organizar", label: "Bloquear ou desbloquear", keys: [{ key: "l", mod: true, shift: true }], display: "⌘⇧L" },
  { id: "hide", group: "Organizar", label: "Ocultar ou mostrar", keys: [{ key: "h", mod: true, shift: true }], display: "⌘⇧H" },
  { id: "insertText", group: "Inserir", label: "Texto", keys: [{ key: "t" }], display: "T" },
  { id: "insertRect", group: "Inserir", label: "Retângulo", keys: [{ key: "r" }], display: "R" },
  { id: "insertImage", group: "Inserir", label: "Imagem", keys: [{ key: "i" }], display: "I" },
  { id: "zoomIn", group: "Ver", label: "Aproximar", keys: [], display: "⌘+", outside: true },
  { id: "zoomOut", group: "Ver", label: "Afastar", keys: [], display: "⌘−", outside: true },
  { id: "zoomReset", group: "Ver", label: "Zoom 100%", keys: [], display: "⌘0", outside: true },
  { id: "fit", group: "Ver", label: "Ajustar à tela", keys: [], display: "⇧1", outside: true },
  { id: "pan", group: "Ver", label: "Arrastar a tela", keys: [], display: "Espaço + arrastar", outside: true },
  { id: "sheet", group: "Ver", label: "Atalhos do teclado", keys: [{ key: "?", shift: "any" }], display: "?" },
];

export const SHORTCUT_GROUPS: ShortcutGroup[] = ["Editar", "Organizar", "Inserir", "Ver"];

const BY_ID = new Map(SHORTCUTS.map((s) => [s.id, s]));

export function shortcutLabel(id: CommandId): string | undefined {
  return BY_ID.get(id)?.display;
}

export function commandLabel(id: CommandId): string {
  return BY_ID.get(id)?.label ?? id;
}

type LayoutMap = { get(code: string): string | undefined };
let layout: LayoutMap | undefined;

export function loadKeyboardLayout() {
  const kb = (navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<LayoutMap> } }).keyboard;
  kb?.getLayoutMap?.()
    .then((map) => {
      layout = map;
    })
    .catch(() => undefined);
}

function chordMatches(chord: Chord, event: KeyboardEvent): boolean {
  if (!!chord.mod !== (event.metaKey || event.ctrlKey)) return false;
  if (!!chord.alt !== event.altKey) return false;
  if (chord.shift !== "any" && !!chord.shift !== event.shiftKey) return false;
  if (chord.key.length > 1) return event.key === chord.key;
  const typed = event.key.length === 1 ? event.key.toLowerCase() : "";
  if (typed === chord.key) return true;
  if (!/^[a-z[\]]$/.test(chord.key)) return false;
  const base = layout?.get(event.code)?.toLowerCase();
  if (base) return base === chord.key;
  return chord.key.length === 1 && /^[a-z]$/.test(chord.key) && event.code === `Key${chord.key.toUpperCase()}`;
}

export function matchShortcut(event: KeyboardEvent): Shortcut | undefined {
  return SHORTCUTS.find((s) => !s.outside && s.keys.some((k) => chordMatches(k, event)));
}
