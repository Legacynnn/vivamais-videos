import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowsClockwise, CheckCircle, CloudArrowDown, CloudArrowUp, DeviceMobile, WarningCircle } from "@phosphor-icons/react";
import { cn } from "@/ui/lib/utils";

type Status = {
  ok?: boolean;
  busy?: boolean;
  message?: string;
  online?: boolean;
  mine?: string[];
  behind?: number;
  incoming?: string[];
  monorepo?: { ref: string; date: string | null; local: boolean; fetched: boolean; latest: boolean | null };
};

type Action = "buscar" | "enviar" | "telas";

type Job = {
  action?: Action;
  running: boolean;
  log?: string[];
  result?: { ok: boolean; message?: string; notes?: string[]; kept?: string[]; pulled?: number; sent?: boolean };
};

const TITLE: Record<Action, [string, string]> = {
  buscar: ["Buscando novidades", "Novidades recebidas"],
  enviar: ["Enviando suas mudanças", "Mudanças enviadas"],
  telas: ["Atualizando as telas do app", "Telas do app atualizadas"],
};

const muted = "text-[color:color-mix(in_oklab,var(--foreground)_50%,transparent)]";
const date = (iso: string | null) => (iso ? iso.split("-").reverse().slice(0, 2).join("/") : "");

function Row({ label, value, tone, title }: { label: string; value: string; tone: "ok" | "warn" | "idle"; title?: string }) {
  return (
    <div className="flex h-6 items-center gap-2 px-1.5 text-[12px]" title={title}>
      <span
        className={cn(
          "size-1.5 shrink-0 rounded-full",
          tone === "ok" && "bg-[color:color-mix(in_oklab,var(--foreground)_30%,transparent)]",
          tone === "warn" && "bg-[color:var(--accent)]",
          tone === "idle" && "bg-[color:color-mix(in_oklab,var(--foreground)_15%,transparent)]",
        )}
      />
      <span className={muted}>{label}</span>
      <span className={cn("ml-auto truncate", tone === "warn" ? "text-[color:var(--foreground)]" : muted)}>{value}</span>
    </div>
  );
}

function ActionButton({ icon, label, primary, disabled, onClick, title }: { icon: React.ReactNode; label: string; primary?: boolean; disabled?: boolean; onClick: () => void; title?: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={title}
      className={cn(
        "flex h-7 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] disabled:cursor-not-allowed disabled:opacity-40",
        primary
          ? "bg-[color:var(--primary)] text-[color:var(--primary-foreground,white)] hover:brightness-110"
          : "border border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] hover:bg-[color:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
      )}
    >
      <span className="flex size-3.5 items-center justify-center [&_svg]:size-3.5">{icon}</span>
      <span className="truncate">{label}</span>
    </button>
  );
}

function JobDialog({ job, onClose }: { job: Job; onClose: () => void }) {
  const action = job.action ?? "buscar";
  const done = !job.running;
  const ok = job.result?.ok;
  const log = job.log ?? [];
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [log.length]);
  const notes = [...(job.result?.notes ?? []), ...(job.result?.kept ?? []).map((k) => `A outra pessoa mexeu na mesma peça. Ficaram as duas: a dela no lugar e a sua como “${k}”.`)];

  return createPortal(
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-[rgb(0_0_0/0.55)] p-4" role="dialog" aria-modal="true" aria-label={TITLE[action][0]}>
      <div className="flex w-full max-w-[460px] flex-col gap-4 rounded-xl border border-[color:color-mix(in_oklab,var(--border)_14%,transparent)] bg-[color:var(--popover,var(--background))] p-5 text-[color:var(--foreground)] shadow-[0_24px_80px_-16px_rgb(0_0_0/0.7)]">
        <div className="flex items-center gap-2.5">
          {!done ? (
            <ArrowsClockwise className="size-5 shrink-0 animate-spin text-[color:var(--accent)]" />
          ) : ok ? (
            <CheckCircle weight="fill" className="size-5 shrink-0 text-[color:var(--accent)]" />
          ) : (
            <WarningCircle weight="fill" className="size-5 shrink-0 text-[color:var(--destructive,#e5484d)]" />
          )}
          <h2 className="text-[15px] font-semibold">{!done ? `${TITLE[action][0]}…` : !ok ? "Não deu certo" : action === "buscar" && !job.result?.pulled ? "Tudo em dia" : TITLE[action][1]}</h2>
        </div>
        {done && !ok ? <p className="text-[13px] leading-5">{job.result?.message}</p> : null}
        {done && ok && notes.length ? (
          <ul className="flex flex-col gap-1.5 text-[13px] leading-5">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        ) : null}
        {done && ok && !notes.length ? <p className={cn("text-[13px]", muted)}>{action === "buscar" && !job.result?.pulled ? "Nenhuma novidade da equipe por enquanto." : "Tudo certo."}</p> : null}
        {!done ? <p className={cn("text-[12.5px] leading-5", muted)}>{action === "telas" ? "Isso pode levar alguns minutos. Deixe esta aba aberta." : "Só um instante. Deixe esta aba aberta."}</p> : null}
        <div ref={ref} className="max-h-[150px] overflow-y-auto rounded-md bg-[color:color-mix(in_oklab,var(--foreground)_5%,transparent)] px-2.5 py-2 font-mono text-[10.5px] leading-4 whitespace-pre-wrap opacity-70">
          {log.length ? log.slice(-60).join("\n") : "…"}
        </div>
        {done ? (
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="h-8 cursor-pointer self-end rounded-md bg-[color:var(--primary)] px-4 text-[13px] font-medium text-[color:var(--primary-foreground,white)] outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
          >
            {ok && (action === "telas" || job.result?.pulled) ? "Recarregar o Studio" : "Fechar"}
          </button>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

export function TeamPanel() {
  const [status, setStatus] = React.useState<Status | null>(null);
  const [job, setJob] = React.useState<Job | null>(null);
  const [checking, setChecking] = React.useState(false);

  const refresh = React.useCallback(async (force = false) => {
    setChecking(true);
    try {
      const res = await fetch(`/api/team/status${force ? "?force=1" : ""}`);
      const body = (await res.json()) as Status;
      setStatus(body);
      if (body.busy) {
        const j = (await (await fetch("/api/team/job")).json()) as Job;
        if (j.running) setJob(j);
      }
    } catch {
      setStatus({ ok: false, message: "Studio sem resposta" });
    } finally {
      setChecking(false);
    }
  }, []);

  React.useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 90000);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);

  React.useEffect(() => {
    if (!job?.running) return;
    const timer = window.setInterval(async () => {
      const next = (await (await fetch("/api/team/job")).json()) as Job;
      setJob(next);
    }, 800);
    return () => window.clearInterval(timer);
  }, [job?.running]);

  const start = async (action: Action) => {
    setJob({ action, running: true, log: [] });
    await new Promise((r) => setTimeout(r, 900));
    const res = await fetch(`/api/team/${action}`, { method: "POST" });
    const body = await res.json();
    setJob(res.ok ? body : { action, running: false, log: [], result: { ok: false, message: body.error ?? "Não consegui começar." } });
  };

  const close = () => {
    const reload = job?.result?.ok && (job.action === "telas" || job.result.pulled);
    setJob(null);
    if (reload) window.location.reload();
    else void refresh(true);
  };

  const mine = status?.mine ?? [];
  const behind = status?.behind ?? 0;
  const mono = status?.monorepo;
  const screensNeed = mono ? !mono.local || !mono.fetched || mono.latest === false : false;
  const failed = status && status.ok === false;

  return (
    <div className="flex flex-col gap-1.5 border-t border-[color:color-mix(in_oklab,var(--border)_8%,transparent)] px-1.5 pt-2 pb-2.5">
      <div className="flex items-center px-1.5 pb-0.5">
        <span className="text-[11px] font-medium text-[color:color-mix(in_oklab,var(--foreground)_45%,transparent)]">Equipe</span>
        <button
          type="button"
          aria-label="Verificar de novo"
          title="Verificar de novo"
          onClick={() => void refresh(true)}
          className={cn("ml-auto flex size-5 cursor-pointer items-center justify-center rounded", muted, "hover:text-[color:var(--foreground)]")}
        >
          <ArrowsClockwise className={cn("size-3", checking && "animate-spin")} />
        </button>
      </div>
      {!status ? (
        <div className={cn("px-1.5 text-[12px]", muted)}>Verificando…</div>
      ) : failed ? (
        <div className="px-1.5 text-[12px] leading-4">{status.message}</div>
      ) : (
        <>
          <Row label="Suas mudanças" value={mine.length ? `${mine.length} ${mine.length === 1 ? "item" : "itens"}` : "tudo enviado"} tone={mine.length ? "warn" : "ok"} title={mine.join("\n")} />
          <Row
            label="Novidades"
            value={status.online === false ? "sem internet" : behind ? `${behind} nova${behind > 1 ? "s" : ""}` : "em dia"}
            tone={status.online === false ? "idle" : behind ? "warn" : "ok"}
            title={status.incoming?.join("\n")}
          />
          {mono ? (
            <Row
              label="Telas do app"
              value={!mono.local ? "faltando" : mono.latest === false ? "nova a caminho" : `em dia · ${date(mono.date)}`}
              tone={!mono.local ? "warn" : mono.latest === false ? "idle" : "ok"}
              title={`App ${mono.ref} de ${date(mono.date)}`}
            />
          ) : null}
          <div className="flex gap-1.5 pt-1">
            <ActionButton
              icon={<CloudArrowDown />}
              label="Buscar"
              primary={behind > 0 && !mine.length}
              disabled={status.online === false}
              title="Traz as mudanças da outra pessoa"
              onClick={() => void start("buscar")}
            />
            <ActionButton
              icon={<CloudArrowUp />}
              label="Enviar"
              primary={mine.length > 0}
              disabled={!mine.length || status.online === false}
              title={mine.length ? `Envia: ${mine.join(", ")}` : "Nada para enviar"}
              onClick={() => void start("enviar")}
            />
          </div>
          {screensNeed ? (
            <ActionButton
              icon={<DeviceMobile />}
              label="Atualizar telas do app"
              title="Traz as telas prontas que o GitHub gerou do app mais novo"
              onClick={() => void start("telas")}
            />
          ) : null}
        </>
      )}
      {job ? <JobDialog job={job} onClose={close} /> : null}
    </div>
  );
}
