import * as React from "react";
import { Menu } from "@base-ui/react/menu";
import { DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut } from "@/ui";
import { cn } from "@/ui/lib/utils";
import type { Layer } from "./model";
import type { CommandId } from "./shortcuts";

export type MenuEntry = { label: string; shortcut?: string; disabled?: boolean; danger?: boolean; run: () => void } | "-";

export type MenuState = { x: number; y: number; entries: MenuEntry[] };

type Common = {
  run: (id: CommandId) => void;
  shortcutLabel: (id: CommandId) => string | undefined;
  commandLabel: (id: CommandId) => string;
  paste: (at?: { x: number; y: number }) => void;
};

function command(c: Common, id: CommandId, extra: Partial<Exclude<MenuEntry, "-">> = {}): MenuEntry {
  return { label: c.commandLabel(id), shortcut: c.shortcutLabel(id), run: () => c.run(id), ...extra };
}

export function canvasEntries(c: Common & { point?: { x: number; y: number }; openElements: () => void; openSheet: () => void }): MenuEntry[] {
  return [
    { label: "Colar aqui", run: () => c.paste(c.point) },
    command(c, "selectAll"),
    "-",
    { label: "Elementos…", run: c.openElements },
    { label: "Atalhos do teclado", shortcut: c.shortcutLabel("sheet"), run: c.openSheet },
  ];
}

export function layerEntries(
  c: Common & { layer: Layer; many: boolean; topLevel: boolean; allTop: boolean; locked: boolean; hidden: boolean; reframe: boolean; copyRef: () => void; exportPng: () => void },
): MenuEntry[] {
  const { layer, many, topLevel, allTop } = c;
  return [
    command(c, "copy"),
    command(c, "cut", { disabled: !allTop }),
    { label: "Colar", shortcut: c.shortcutLabel("paste"), run: () => c.paste() },
    command(c, "duplicate", { disabled: many || !topLevel }),
    command(c, "remove", { danger: true }),
    "-",
    command(c, "forward", { disabled: !allTop }),
    command(c, "backward", { disabled: !allTop }),
    command(c, "front", { disabled: !allTop }),
    command(c, "back", { disabled: !allTop }),
    "-",
    ...(many ? [command(c, "group", { disabled: !allTop })] : []),
    ...(!many && topLevel && layer.type === "group" ? [command(c, "ungroup")] : []),
    command(c, "lock", { label: c.locked ? "Desbloquear" : "Bloquear" }),
    command(c, "hide", { label: c.hidden ? "Mostrar" : "Ocultar" }),
    "-",
    ...(!many && c.reframe ? [command(c, "enter", { label: "Reenquadrar foto" })] : []),
    ...(!many && topLevel && (layer.type === "text" || layer.type === "chip") ? [command(c, "enter", { label: "Editar texto" })] : []),
    "-",
    ...(allTop && layer.type !== "screen" ? [command(c, "saveElement")] : []),
    { label: "Copiar referência", run: c.copyRef },
    ...(allTop ? [{ label: "Exportar PNG transparente", run: c.exportPng }] : []),
  ];
}

function tidy(entries: MenuEntry[]): MenuEntry[] {
  const out: MenuEntry[] = [];
  for (const e of entries) {
    if (e === "-" && (!out.length || out[out.length - 1] === "-")) continue;
    out.push(e);
  }
  if (out[out.length - 1] === "-") out.pop();
  return out;
}

export function CanvasMenu({ menu, onClose }: { menu: MenuState | null; onClose: () => void }) {
  const anchor = React.useMemo(
    () => (menu ? { getBoundingClientRect: () => DOMRect.fromRect({ x: menu.x, y: menu.y, width: 0, height: 0 }) } : null),
    [menu],
  );
  const entries = menu ? tidy(menu.entries) : [];
  return (
    <Menu.Root open={!!menu} onOpenChange={(open) => !open && onClose()} modal={false}>
      <Menu.Portal>
        <Menu.Positioner className="isolate z-50 outline-none" anchor={anchor} side="bottom" align="start" sideOffset={2} collisionPadding={8}>
          <Menu.Popup
            data-panel-id="context-menu"
            onPointerDown={(e) => e.stopPropagation()}
            onContextMenu={(e) => e.preventDefault()}
            className={cn(
              "floating-popup-surface z-50 max-h-(--available-height) min-w-56 overflow-y-auto rounded-lg border p-1 whitespace-nowrap",
              "popup-text-xs-plus text-[color:var(--popover-foreground)] shadow-[0_12px_40px_-12px_rgb(0_0_0/0.45)] outline-none",
              "supports-backdrop-filter:backdrop-blur-2xl",
            )}
          >
            {entries.map((e, i) =>
              e === "-" ? (
                <DropdownMenuSeparator key={`s${i}`} />
              ) : (
                <DropdownMenuItem
                  key={e.label}
                  disabled={e.disabled}
                  variant={e.danger ? "destructive" : "default"}
                  onClick={() => {
                    onClose();
                    e.run();
                  }}
                >
                  <span>{e.label}</span>
                  {e.shortcut ? <DropdownMenuShortcut className="pl-6 font-mono tracking-normal text-[11px]">{e.shortcut}</DropdownMenuShortcut> : null}
                </DropdownMenuItem>
              ),
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
