import type { CSSProperties, ReactNode } from 'react';
import { F, SCREEN, T } from '../../../prontuario/ports/mobile';
import { Lucide } from './PatientIcons';

export type MemoryState = {
  title: string;
  lead: string;
  meta: string;
  consent: string;
  memoryOn: boolean;
  healthOn: boolean;
  preferences: readonly string[];
  profile: string;
  items: readonly string[];
  fresh: number | null;
  freshP: number;
  pressed: string | null;
};

const txt = (size: number, line: number | string, weight: number, color: string, family: string = F.text): CSSProperties => ({ fontFamily: family, fontSize: size, lineHeight: typeof line === 'number' ? `${String(line)}px` : line, fontWeight: weight, color, margin: 0 });

function Switch({ on }: { on: boolean }) {
  return (
    <span style={{ position: 'relative', width: 51, height: 31, borderRadius: 16, background: on ? T.primary : '#E6E4EC', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 2, left: on ? 22 : 2, width: 27, height: 27, borderRadius: 14, background: '#FFFFFF', boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 1px 1px rgba(0,0,0,0.16)' }} />
    </span>
  );
}

function Panel({ title, children, pane }: { title: string; children: ReactNode; pane?: string }) {
  return (
    <div data-pane={pane} style={{ margin: '0 16px', padding: 8, borderRadius: 20, background: T.tile }}>
      <div style={{ display: 'flex', alignItems: 'center', minHeight: 36, padding: '0 12px 4px' }}>
        <p style={txt(14, 20, 500, T.foregroundBody)}>{title}</p>
      </div>
      {children}
    </div>
  );
}

function Well({ children }: { children: ReactNode }) {
  return <div style={{ borderRadius: 12, background: '#FFFFFF', overflow: 'hidden', padding: '0 12px' }}>{children}</div>;
}

const Divider = () => <div style={{ height: 0.5, background: T.border }} />;

function SwitchRow({ label, detail, on }: { label: string; detail: string; on: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <p style={txt(15, 20, 500, T.foreground)}>{label}</p>
        <p style={txt(13, 18, 400, T.mutedForeground)}>{detail}</p>
      </div>
      <Switch on={on} />
    </div>
  );
}

function Rows({ items, fresh, freshP, pressed, group }: { items: readonly string[]; fresh: number | null; freshP: number; pressed: string | null; group: string }) {
  return (
    <Well>
      {items.map((text, i) => {
        const isFresh = i === fresh;
        const p = isFresh ? freshP : 1;
        const id = `apagar-${group}-${String(i)}`;
        return (
          <div key={text} style={{ maxHeight: isFresh ? 76 * p : undefined, overflow: isFresh ? 'hidden' : undefined }}>
            {i > 0 ? <Divider /> : null}
            <div data-memory-row={isFresh ? 'fresh' : String(i)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', opacity: p }}>
              <p style={{ ...txt(15, 21, 400, T.foreground), flex: 1, minWidth: 0 }}>{text}</p>
              <span data-press={id} style={{ height: 44, padding: '0 16px', borderRadius: 999, display: 'flex', alignItems: 'center', background: pressed === id ? '#E6E4EC' : T.muted, flexShrink: 0 }}>
                <span style={txt(15, 20, 500, T.foreground)}>Apagar</span>
              </span>
            </div>
          </div>
        );
      })}
    </Well>
  );
}

export function PatientMemory({ s }: { s: MemoryState }) {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF', overflow: 'hidden' }}>
      <div style={{ paddingTop: SCREEN.top, background: '#FFFFFF', position: 'relative', zIndex: 2 }}>
        <div style={{ height: 52, display: 'flex', alignItems: 'center', padding: '0 16px' }}>
          <div style={{ width: 90, display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 40, height: 40, marginLeft: -8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Lucide name="chevronLeft" size={24} strokeWidth={2.2} color={T.foreground} />
            </div>
          </div>
          <p style={{ ...txt(16, 22, 700, T.foreground), flex: 1, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</p>
          <div style={{ width: 90 }} />
        </div>
      </div>
      <div style={{ paddingTop: 8, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ padding: '4px 20px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <p style={{ ...txt(24, 30, 500, T.foreground, F.brand), letterSpacing: -0.3 }}>{s.title}</p>
          <p style={txt(15, 21, 400, T.mutedForeground)}>{s.lead}</p>
          <p style={{ ...txt(13, 18, 500, T.foregroundBody), marginTop: 2 }}>{s.meta}</p>
        </div>
        <Panel title="Permissões">
          <Well>
            <SwitchRow label="Deixar a IA lembrar o que você contar" detail="Preferências de atendimento valem para a conta toda." on={s.memoryOn} />
            <Divider />
            <SwitchRow label="Lembrar informações de saúde" detail={s.consent} on={s.healthOn} />
          </Well>
        </Panel>
        {s.preferences.length > 0 ? (
          <Panel title="Preferências">
            <Rows items={s.preferences} fresh={null} freshP={1} pressed={s.pressed} group="pref" />
          </Panel>
        ) : null}
        <Panel title={`Sobre ${s.profile}`} pane="memoria">
          <Rows items={s.items} fresh={s.fresh} freshP={s.freshP} pressed={s.pressed} group="perfil" />
        </Panel>
        <div style={{ margin: '0 16px', height: 48, borderRadius: 999, boxSizing: 'border-box', border: `1px solid ${T.border}`, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={txt(15, 20, 500, T.foreground)}>Apagar tudo</span>
        </div>
      </div>
    </div>
  );
}
