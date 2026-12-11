import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/ui";
import { SHORTCUTS, SHORTCUT_GROUPS } from "./shortcuts";

export function ShortcutSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="2xl" data-panel-id="shortcuts" onPointerDown={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>Atalhos do teclado</DialogTitle>
          <DialogDescription>Funcionam quando nenhum campo de texto está ativo. O botão direito numa camada mostra as mesmas ações.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
          {SHORTCUT_GROUPS.map((group) => (
            <section key={group} className="flex flex-col gap-1">
              <h3 className="pb-1 text-[11px] font-semibold tracking-wide text-[color:color-mix(in_oklab,var(--foreground)_55%,transparent)] uppercase">{group}</h3>
              {SHORTCUTS.filter((s) => s.group === group).map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-4 py-0.5 text-[12.5px]">
                  <span>{s.label}</span>
                  <kbd className="rounded-md bg-[color:color-mix(in_oklab,var(--foreground)_7%,transparent)] px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-[color:color-mix(in_oklab,var(--foreground)_80%,transparent)]">
                    {s.display}
                  </kbd>
                </div>
              ))}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
