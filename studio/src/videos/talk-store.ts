import * as React from "react";
import type { Clip, Cut, TalkDoc, TalkFormat, Word } from "@vm-talk/schema";

export type Peaks = { rate: number; peaks: number[] };

export type SaveState = "idle" | "saving" | "saved" | "error";

const json = async <T,>(res: Response): Promise<T> => {
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? res.statusText);
  return res.json();
};

export const talkApi = {
  get: (id: string) => fetch(`/api/talks/${id}`, { cache: "no-store" }).then((r) => json<TalkDoc>(r)),
  put: (doc: TalkDoc) => fetch(`/api/talks/${doc.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(doc) }).then((r) => json<{ ok: true }>(r)),
  words: (id: string, src: string) => fetch(`/api/talks/${id}/words/${src}`).then((r) => json<Word[]>(r)),
  peaks: (id: string, src: string) => fetch(`/api/talks/${id}/peaks/${src}`).then((r) => json<Peaks>(r)),
  shots: () => fetch("/api/talk-shots").then((r) => json<string[]>(r)),
  proxy: (id: string, src: string) => `/remotion-public/talks/${id}/${src}.proxy.mp4`,
};

export function useTalk(docId: string | null) {
  const [doc, setDoc] = React.useState<TalkDoc | null>(null);
  const [save, setSave] = React.useState<SaveState>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const cur = React.useRef<TalkDoc | null>(null);
  const past = React.useRef<TalkDoc[]>([]);
  const future = React.useRef<TalkDoc[]>([]);
  const last = React.useRef<{ key?: string; at: number }>({ at: 0 });
  const dirty = React.useRef(false);
  const timer = React.useRef<number | undefined>(undefined);
  const chain = React.useRef<Promise<unknown>>(Promise.resolve());

  const flush = React.useCallback((): Promise<unknown> => {
    window.clearTimeout(timer.current);
    const doc = dirty.current ? cur.current : null;
    if (!doc) return chain.current;
    dirty.current = false;
    chain.current = chain.current.then(async () => {
      try {
        await talkApi.put(doc);
        setError(null);
        if (!dirty.current) setSave("saved");
      } catch (e) {
        if (cur.current?.id === doc.id) {
          dirty.current = true;
          timer.current = window.setTimeout(flush, 3000);
        }
        setError(e instanceof Error ? e.message : String(e));
        setSave("error");
      }
    });
    return chain.current;
  }, []);

  const apply = React.useCallback(
    (next: TalkDoc) => {
      cur.current = next;
      setDoc(next);
      dirty.current = true;
      setSave("saving");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 700);
    },
    [flush],
  );

  React.useEffect(() => {
    if (!docId) return;
    let alive = true;
    cur.current = null;
    past.current = [];
    future.current = [];
    setDoc(null);
    setSave("idle");
    talkApi
      .get(docId)
      .then((d) => {
        if (!alive) return;
        cur.current = d;
        setDoc(d);
      })
      .catch((e) => alive && setError(String(e)));
    return () => {
      alive = false;
      void flush();
    };
  }, [docId, flush]);

  React.useEffect(() => {
    const hot = import.meta.hot;
    if (!hot) return;
    const on = ({ id, doc: next }: { id: string; doc: TalkDoc }) => {
      if (id !== docId || dirty.current || !cur.current) return;
      past.current.push(cur.current);
      cur.current = next;
      setDoc(next);
    };
    hot.on("studio:talk", on);
    return () => hot.off("studio:talk", on);
  }, [docId]);

  React.useEffect(() => {
    const on = () => void flush();
    window.addEventListener("beforeunload", on);
    return () => window.removeEventListener("beforeunload", on);
  }, [flush]);

  const change = React.useCallback(
    (fn: (d: TalkDoc) => TalkDoc, key?: string) => {
      const base = cur.current;
      if (!base) return;
      const next = fn(base);
      if (next === base) return;
      const now = Date.now();
      const coalesce = key && last.current.key === key && now - last.current.at < 1200;
      if (!coalesce) {
        past.current.push(base);
        if (past.current.length > 300) past.current.shift();
      }
      last.current = { key, at: now };
      future.current = [];
      apply(next);
    },
    [apply],
  );

  const undo = React.useCallback(() => {
    const prev = past.current.pop();
    if (!prev || !cur.current) return;
    future.current.push(cur.current);
    last.current = { at: 0 };
    apply(prev);
  }, [apply]);

  const redo = React.useCallback(() => {
    const next = future.current.pop();
    if (!next || !cur.current) return;
    past.current.push(cur.current);
    last.current = { at: 0 };
    apply(next);
  }, [apply]);

  return { doc, save, error, change, undo, redo, flush };
}

export type Talk = ReturnType<typeof useTalk>;

export function useTalkMedia(docId: string | null, sources: string[]) {
  const [words, setWords] = React.useState<Record<string, Word[]>>({});
  const [peaks, setPeaks] = React.useState<Record<string, Peaks>>({});
  const key = sources.join(",");
  React.useEffect(() => {
    if (!docId) return;
    let alive = true;
    for (const src of key.split(",").filter(Boolean)) {
      talkApi.words(docId, src).then((w) => alive && setWords((s) => ({ ...s, [src]: w }))).catch(() => {});
      talkApi.peaks(docId, src).then((p) => alive && setPeaks((s) => ({ ...s, [src]: p }))).catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [docId, key]);
  return { words, peaks };
}

export function useShots(enabled: boolean) {
  const [shots, setShots] = React.useState<string[]>([]);
  React.useEffect(() => {
    if (enabled) talkApi.shots().then(setShots).catch(() => {});
  }, [enabled]);
  return shots;
}

export const snap = (t: number, fps: number) => +(Math.round(t * fps) / fps).toFixed(4);

export const clipId = () => `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const mapCut = (d: TalkDoc, cutId: string, fn: (c: Cut) => Cut): TalkDoc => ({ ...d, cuts: d.cuts.map((c) => (c.id === cutId ? fn(c) : c)) });

export const mapClip = (d: TalkDoc, cutId: string, id: string, fn: (c: Clip) => Clip): TalkDoc => mapCut(d, cutId, (cut) => ({ ...cut, clips: cut.clips.map((c) => (c.id === id ? fn(c) : c)) }));

export function moveClip(d: TalkDoc, cutId: string, from: number, to: number): TalkDoc {
  return mapCut(d, cutId, (cut) => {
    if (from === to || from < 0 || to < 0 || from >= cut.clips.length || to >= cut.clips.length) return cut;
    const clips = [...cut.clips];
    const [c] = clips.splice(from, 1);
    clips.splice(to, 0, c);
    return { ...cut, clips };
  });
}

export function insertClip(d: TalkDoc, cutId: string, at: number, clip: Clip): TalkDoc {
  return mapCut(d, cutId, (cut) => {
    const clips = [...cut.clips];
    clips.splice(Math.max(0, Math.min(clips.length, at)), 0, clip);
    return { ...cut, clips };
  });
}

export const removeClip = (d: TalkDoc, cutId: string, id: string): TalkDoc => mapCut(d, cutId, (cut) => ({ ...cut, clips: cut.clips.filter((c) => c.id !== id) }));

export const otherFormat = (f: TalkFormat): TalkFormat => (f === "9:16" ? "16:9" : "9:16");

export function newCutId(d: TalkDoc, format: TalkFormat) {
  const base = format === "9:16" ? "vertical" : "horizontal";
  let id = base;
  for (let i = 2; d.cuts.some((c) => c.id === id); i++) id = `${base}-${i}`;
  return id;
}

export const MIN_FRAMES = 6;

export type Line = { words: { w: Word; i: number }[]; s: number };

export function lines(words: Word[]): Line[] {
  const out: Line[] = [];
  let cur: Line | null = null;
  words.forEach((w, i) => {
    const prev = words[i - 1];
    const gap = prev ? w.s - prev.e : 0;
    if (!cur || gap > 0.9 || (prev && /[.!?…]$/.test(prev.w)) || cur.words.length >= 22) {
      cur = { words: [], s: w.s };
      out.push(cur);
    }
    cur.words.push({ w, i });
  });
  return out;
}

export type Chunk = { words: Word[]; s: number; e: number };

export function chunks(words: Word[]): Chunk[] {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.w.length + 1, 0);
    if (cur.length && (cur.length >= 4 || len + w.w.length > 24)) flush();
    cur.push(w);
    if (/[.,!?…:]$/.test(w.w)) flush();
  }
  flush();
  return out;
}

export const seconds = (t: number) => {
  const m = Math.floor(t / 60);
  const s = t - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, "0")}`;
};

export function useClipActions({
  talk,
  cut,
  items,
  fps,
  frame,
  selected,
  select,
  seek,
}: {
  talk: Talk;
  cut: Cut | null;
  items: { id: string; from: number; frames: number; in: number; index: number }[];
  fps: number;
  frame: number;
  selected: string | null;
  select: (id: string | null) => void;
  seek: (f: number) => void;
}) {
  const cutId = cut?.id ?? "";
  const split = React.useCallback(() => {
    if (!cut) return false;
    const t = items.find((c) => frame >= c.from && frame < c.from + c.frames);
    if (!t) return false;
    const local = frame - t.from;
    if (local < MIN_FRAMES || t.frames - local < MIN_FRAMES) return false;
    const raw = cut.clips.find((c) => c.id === t.id)!;
    const at = snap(t.in + local / fps, fps);
    const b: Clip = { ...raw, id: clipId(), in: at };
    delete b.text;
    delete b.enter;
    if (raw.caption?.off) b.caption = { off: true };
    else delete b.caption;
    talk.change((d) => insertClip(mapClip(d, cutId, raw.id, (c) => ({ ...c, out: at })), cutId, t.index + 1, b));
    select(b.id);
    return true;
  }, [cut, items, frame, fps, talk, cutId, select]);

  const duplicate = React.useCallback(() => {
    const i = cut?.clips.findIndex((c) => c.id === selected) ?? -1;
    if (!cut || i < 0) return;
    const copy = { ...structuredClone(cut.clips[i]), id: clipId() };
    talk.change((d) => insertClip(d, cutId, i + 1, copy));
    select(copy.id);
  }, [cut, selected, talk, cutId, select]);

  const remove = React.useCallback(() => {
    const i = cut?.clips.findIndex((c) => c.id === selected) ?? -1;
    if (!cut || i < 0) return;
    const next = cut.clips[i + 1] ?? cut.clips[i - 1];
    talk.change((d) => removeClip(d, cutId, cut.clips[i].id));
    select(next?.id ?? null);
  }, [cut, selected, talk, cutId, select]);

  const move = React.useCallback(
    (dir: -1 | 1) => {
      const i = cut?.clips.findIndex((c) => c.id === selected) ?? -1;
      if (!cut || i < 0 || i + dir < 0 || i + dir >= cut.clips.length) return;
      talk.change((d) => moveClip(d, cutId, i, i + dir));
      const other = items[i + dir];
      if (other) seek(dir < 0 ? other.from : items[i].from + other.frames);
    },
    [cut, selected, talk, cutId, items, seek],
  );

  return { split, duplicate, remove, move };
}
