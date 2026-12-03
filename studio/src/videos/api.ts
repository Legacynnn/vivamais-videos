import * as React from "react";

export type Reply = { author: string; text: string; at: string };

export type Comment = {
  id: string;
  frame: number;
  to?: number;
  x?: number;
  y?: number;
  text: string;
  author: string;
  createdAt: string;
  status: "aberto" | "feito";
  replies?: Reply[];
};

export type Job = {
  jid: string;
  status: "fila" | "rodando" | "pronto" | "erro" | "cancelado";
  stage: string;
  progress: number;
  log: string[];
  output: string;
  createdAt: number;
  spec: { id: string; preset?: string; kind?: "still" | "video"; frame?: number; range?: [number, number] };
};

export type Render = { path: string; name: string; size: number; at: number; kind: "video" | "still" };

const json = async <T,>(res: Response): Promise<T> => {
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? res.statusText);
  return res.json();
};

export const api = {
  comments: (id: string) => fetch(`/api/video/comments/${id}`).then((r) => json<{ comments: Comment[] }>(r)),
  addComment: (id: string, body: Partial<Comment> & { meta?: Record<string, number> }) =>
    fetch(`/api/video/comments/${id}`, { method: "POST", body: JSON.stringify(body) }).then((r) => json<Comment>(r)),
  patchComment: (id: string, cid: string, body: Partial<Comment> & { reply?: string }) =>
    fetch(`/api/video/comments/${id}/${cid}`, { method: "PATCH", body: JSON.stringify(body) }).then((r) => json<Comment>(r)),
  deleteComment: (id: string, cid: string) => fetch(`/api/video/comments/${id}/${cid}`, { method: "DELETE" }).then((r) => json(r)),
  renders: (id: string) => fetch(`/api/video/renders?id=${id}`).then((r) => json<Render[]>(r)),
  jobs: () => fetch("/api/video/jobs").then((r) => json<Job[]>(r)),
  render: (spec: Record<string, unknown>) => fetch("/api/video/render", { method: "POST", body: JSON.stringify(spec) }).then((r) => json<Job>(r)),
  cancel: (jid: string) => fetch(`/api/video/jobs/${jid}/cancel`, { method: "POST" }).then((r) => json<Job>(r)),
  reveal: (path: string) => fetch("/api/video/reveal", { method: "POST", body: JSON.stringify({ path }) }),
  fileUrl: (path: string, download = false) => `/api/video/file?path=${encodeURIComponent(path)}${download ? "&download" : ""}`,
};

export function useComments(id: string | null) {
  const [comments, setComments] = React.useState<Comment[]>([]);
  const reload = React.useCallback(() => {
    if (!id) return setComments([]);
    api.comments(id).then((d) => setComments(d.comments)).catch(() => setComments([]));
  }, [id]);
  React.useEffect(() => {
    reload();
    const t = window.setInterval(reload, 8000);
    return () => window.clearInterval(t);
  }, [reload]);
  return { comments, reload };
}

export function useJobs(onFinish: () => void) {
  const [jobs, setJobs] = React.useState<Job[]>([]);
  const active = React.useRef(new Set<string>());
  const finish = React.useRef(onFinish);
  finish.current = onFinish;
  const reload = React.useCallback(() => {
    api.jobs().then((list) => {
      setJobs(list);
      const now = new Set(list.filter((j) => j.status === "fila" || j.status === "rodando").map((j) => j.jid));
      if ([...active.current].some((jid) => !now.has(jid))) finish.current();
      active.current = now;
    }).catch(() => {});
  }, []);
  const busy = jobs.some((j) => j.status === "rodando" || j.status === "fila");
  React.useEffect(() => {
    reload();
    const t = window.setInterval(reload, busy ? 700 : 4000);
    return () => window.clearInterval(t);
  }, [reload, busy]);
  return { jobs, reload };
}

export function useRenders(id: string | null) {
  const [renders, setRenders] = React.useState<Render[]>([]);
  const reload = React.useCallback(() => {
    if (!id) return setRenders([]);
    api.renders(id).then(setRenders).catch(() => setRenders([]));
  }, [id]);
  React.useEffect(reload, [reload]);
  return { renders, reload };
}

export function timecode(frame: number, fps: number) {
  const f = Math.max(0, Math.round(frame));
  const s = Math.floor(f / fps);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 60))}:${p(s % 60)}:${p(f % fps)}`;
}

export function bytes(n: number) {
  return n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.round(n / 1e3)} KB`;
}

export function ago(ms: number) {
  const d = (Date.now() - ms) / 1000;
  if (d < 60) return "agora";
  if (d < 3600) return `${Math.floor(d / 60)} min`;
  if (d < 86400) return `${Math.floor(d / 3600)} h`;
  return new Date(ms).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}
