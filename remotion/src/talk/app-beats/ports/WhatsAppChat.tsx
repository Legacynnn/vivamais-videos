import type { CSSProperties, ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { ReceitaPage } from '../../../jornada/ports/PhoneDoc';
import { SCREEN } from '../../../prontuario/ports/mobile';

export const WA = {
  wall: '#EFE7DE',
  bar: '#F6F6F6',
  sent: '#D9FDD3',
  meta: '#667781',
  ink: '#111B21',
  hair: '#D1D7DB',
  link: '#027EB5',
  green: '#1DAA61',
  tick: '#53BDEB',
  icon: '#1F2C33',
} as const;

const SYS = '-apple-system, "SF Pro Text", "Helvetica Neue", Helvetica, Arial, sans-serif';
const DISPLAY = '-apple-system, "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif';

export type WaItem =
  | { kind: 'day'; id: string; label: string; p: number }
  | { kind: 'text'; id: string; me: boolean; text: string; time: string; p: number; tail?: boolean }
  | { kind: 'doc'; id: string; file: string; meta: string; time: string; p: number }
  | { kind: 'flow'; id: string; body: string; button: string; time: string; p: number };

export type WaFlowScreen = {
  title: string;
  heading: string;
  intro: string;
  steps: readonly string[];
  caption: string;
  label: string;
  options: readonly { id: string; title: string; description: string }[];
  footer: string;
  managed: string;
  more: string;
};

export type WhatsAppState = {
  name: string;
  status: string;
  typing: boolean;
  items: readonly WaItem[];
  composer: { text: string; caret: boolean };
  pressed: string | null;
  sheet: number;
  flow: WaFlowScreen;
  choice: string;
};

const t = (size: number, line: number | string, weight: number, color: string = WA.ink, family = SYS): CSSProperties => ({ fontFamily: family, fontSize: size, lineHeight: typeof line === 'number' ? `${String(line)}px` : line, fontWeight: weight, color, margin: 0 });

function Path({ d, size, color, sw = 1.8, fill = 'none', box = 24 }: { d: readonly string[]; size: number; color: string; sw?: number; fill?: string; box?: number }) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${String(box)} ${String(box)}`} fill={fill} stroke={fill === 'none' ? color : 'none'} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, display: 'block' }}>
      {d.map((p) => (
        <path key={p} d={p} fill={fill === 'none' ? 'none' : color} />
      ))}
    </svg>
  );
}

const I = {
  back: ['m15 18-6-6 6-6'],
  video: ['m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5', 'M4 6h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z'],
  phone: ['M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384'],
  plus: ['M5 12h14', 'M12 5v14'],
  camera: ['M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z', 'M15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  mic: ['M12 19v3', 'M19 10v2a7 7 0 0 1-14 0v-2', 'M12 2a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z'],
  sticker: ['M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z', 'M15 3v4a2 2 0 0 0 2 2h4', 'M8 13h.01', 'M16 13h.01', 'M10 16s.8 1 2 1c1.3 0 2-1 2-1'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  more: ['M12 12h.01', 'M19 12h.01', 'M5 12h.01'],
  list: ['M3 5h.01', 'M3 12h.01', 'M3 19h.01', 'M8 5h13', 'M8 12h13', 'M8 19h13'],
};

function Verified({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0, display: 'block' }}>
      <path d="M12 1.5l2.6 1.9 3.2-.2 1 3 2.7 1.8-1 3 1 3-2.7 1.8-1 3-3.2-.2L12 22.5l-2.6-1.9-3.2.2-1-3-2.7-1.8 1-3-1-3 2.7-1.8 1-3 3.2.2z" fill="#0866FF" />
      <path d="m7.8 12.2 2.8 2.8 5.6-5.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Ticks() {
  return (
    <svg width={17} height={11} viewBox="0 0 17 11" fill="none" stroke={WA.tick} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ display: 'block' }}>
      <path d="m1 6 3 3 6-7M7 8.5l.8.6 6-7" />
    </svg>
  );
}

export function WaRich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re = /(\*[^*\n]+\*|_[^_\n]+_)/g;
  let last = 0;
  let k = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push(<span key={k++}>{text.slice(last, m.index)}</span>);
    const inner = m[0].slice(1, -1);
    out.push(
      m[0].startsWith('*') ? (
        <b key={k++} style={{ fontWeight: 600 }}>
          {inner}
        </b>
      ) : (
        <i key={k++}>{inner}</i>
      ),
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<span key={k++}>{text.slice(last)}</span>);
  return <>{out}</>;
}

function Meta({ me, time }: { me: boolean; time: string }) {
  return (
    <span style={{ float: 'right', display: 'inline-flex', alignItems: 'center', gap: 3, marginLeft: 10, marginTop: 7, marginBottom: -5, ...t(11, 13, 400, WA.meta) }}>
      {time}
      {me ? <Ticks /> : null}
    </span>
  );
}

function Tail({ me, color }: { me: boolean; color: string }) {
  return (
    <svg width={10} height={14} viewBox="0 0 10 14" style={{ position: 'absolute', bottom: 0, [me ? 'right' : 'left']: -5, transform: me ? 'none' : 'scaleX(-1)' }}>
      <path d="M0 0v14h10C5 13 1 9 0 0z" fill={color} />
    </svg>
  );
}

function Bubble({ me, tail = true, width, pad = true, children, id }: { me: boolean; tail?: boolean; width?: number; pad?: boolean; children: ReactNode; id?: string }) {
  const bg = me ? WA.sent : '#FFFFFF';
  return (
    <div style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', padding: '0 14px' }}>
      <div data-wa={id} style={{ position: 'relative', maxWidth: 290, width, boxSizing: 'border-box', background: bg, borderRadius: 9, borderBottomRightRadius: me && tail ? 2 : 9, borderBottomLeftRadius: !me && tail ? 2 : 9, padding: pad ? '6px 9px 7px' : 3, boxShadow: '0 1px 0.5px rgba(11,20,26,.13)', ...t(16, 21, 400) }}>
        {tail ? <Tail me={me} color={bg} /> : null}
        {children}
      </div>
    </div>
  );
}

function TextMsg({ item }: { item: Extract<WaItem, { kind: 'text' }> }) {
  return (
    <Bubble me={item.me} tail={item.tail !== false} id={item.id}>
      <span style={{ whiteSpace: 'pre-wrap' }}>
        <WaRich text={item.text} />
      </span>
      <Meta me={item.me} time={item.time} />
    </Bubble>
  );
}

function PdfBadge() {
  return (
    <span style={{ position: 'relative', width: 28, height: 34, flexShrink: 0 }}>
      <svg width={28} height={34} viewBox="0 0 28 34" style={{ position: 'absolute', inset: 0 }}>
        <path d="M3 0h16l9 9v22a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3V3a3 3 0 0 1 3-3z" fill="#E5483F" />
        <path d="M19 0v6a3 3 0 0 0 3 3h6z" fill="#F29690" />
      </svg>
      <span style={{ position: 'absolute', left: 0, right: 0, bottom: 5, textAlign: 'center', ...t(8, 10, 700, '#FFFFFF') }}>PDF</span>
    </span>
  );
}

function DocMsg({ item }: { item: Extract<WaItem, { kind: 'doc' }> }) {
  return (
    <Bubble me={false} width={286} pad={false} id={item.id}>
      <div data-wa-doc style={{ borderRadius: 7, overflow: 'hidden' }}>
        <div style={{ height: 132, background: '#F2F1F6', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.7705)', transformOrigin: '0 0' }}>
            <ReceitaPage />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', background: '#F5F6F6' }}>
          <PdfBadge />
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ ...t(15, 19, 400), whiteSpace: 'nowrap' }}>{item.file}</p>
            <p style={t(12, 16, 400, WA.meta)}>{item.meta}</p>
          </div>
        </div>
      </div>
      <p style={{ ...t(11, 13, 400, WA.meta), textAlign: 'right', padding: '4px 6px 2px' }}>{item.time}</p>
    </Bubble>
  );
}

function FlowMsg({ item, pressed }: { item: Extract<WaItem, { kind: 'flow' }>; pressed: boolean }) {
  return (
    <Bubble me={false} width={286} pad={false} id={item.id}>
      <div style={{ padding: '6px 9px 7px' }}>
        <span>
          <WaRich text={item.body} />
        </span>
        <Meta me={false} time={item.time} />
      </div>
      <div style={{ height: 0.5, background: '#E9EDEF', margin: '0 -3px' }} />
      <div data-press="wa-flow" style={{ height: 42, margin: '0 -3px -3px', borderRadius: '0 0 9px 9px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, background: pressed ? '#F0F2F5' : 'transparent' }}>
        <Path d={I.list} size={18} color={WA.link} sw={2} />
        <span style={t(16, 20, 500, WA.link)}>{item.button}</span>
      </div>
    </Bubble>
  );
}

function DayChip({ label }: { label: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2px 0' }}>
      <span style={{ background: '#FFFFFF', borderRadius: 8, padding: '4px 10px', boxShadow: '0 1px 0.5px rgba(11,20,26,.13)', ...t(12.5, 16, 500, '#54656F') }}>{label}</span>
    </div>
  );
}

function Grow({ p, est, children }: { p: number; est: number; children: ReactNode }) {
  const done = p >= 1;
  return (
    <div style={{ maxHeight: done ? undefined : est * Math.min(1, p * 1.3), overflow: done ? 'visible' : 'hidden' }}>
      <div style={{ opacity: Math.min(1, p * 1.6), transform: `scale(${(0.92 + 0.08 * Math.min(1, p * 1.3)).toFixed(4)})`, transformOrigin: 'bottom center' }}>{children}</div>
    </div>
  );
}

const estimate = (item: WaItem) => (item.kind === 'day' ? 30 : item.kind === 'doc' ? 230 : item.kind === 'flow' ? 120 : 34 + Math.ceil(item.text.length / 34) * 21);

function Header({ s }: { s: WhatsAppState }) {
  return (
    <div style={{ position: 'relative', zIndex: 3, paddingTop: SCREEN.top, background: WA.bar, borderBottom: `0.5px solid ${WA.hair}` }}>
      <div style={{ height: 52, display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px 0 6px' }}>
        <Path d={I.back} size={30} color={WA.icon} sw={2.2} />
        <span style={{ width: 36, height: 36, borderRadius: 18, background: '#7E3BED', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Img src={staticFile('logos/simbolo-branco.svg')} style={{ width: 20, height: 20 }} />
        </span>
        <div style={{ flex: 1, minWidth: 0, marginLeft: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={t(16.5, 20, 600, WA.ink, DISPLAY)}>{s.name}</span>
            <Verified size={15} />
          </div>
          <p style={{ ...t(12.5, 16, 400, WA.meta), marginTop: 1 }}>{s.typing ? 'digitando…' : s.status}</p>
        </div>
        <Path d={I.video} size={24} color={WA.icon} />
        <span style={{ width: 18 }} />
        <Path d={I.phone} size={21} color={WA.icon} />
      </div>
    </div>
  );
}

function Composer({ s }: { s: WhatsAppState }) {
  const has = s.composer.text.length > 0;
  return (
    <div style={{ position: 'relative', zIndex: 3, background: WA.bar, borderTop: `0.5px solid ${WA.hair}`, padding: `7px 10px ${String(SCREEN.bottom - 4)}px` }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
        <span style={{ height: 34, display: 'flex', alignItems: 'center' }}>
          <Path d={I.plus} size={26} color={WA.icon} sw={1.8} />
        </span>
        <div data-wa-input style={{ flex: 1, minHeight: 34, boxSizing: 'border-box', borderRadius: 18, background: '#FFFFFF', border: '0.5px solid #D9DCDE', display: 'flex', alignItems: 'center', padding: '6px 10px 6px 12px', gap: 8 }}>
          <span style={{ flex: 1, minWidth: 0, ...t(16, 21, 400) }}>
            {s.composer.text}
            {s.composer.caret ? <span style={{ display: 'inline-block', width: 2, height: 19, marginLeft: 1, marginBottom: -4, background: WA.green }} /> : null}
          </span>
          {has ? null : <Path d={I.sticker} size={20} color={WA.icon} sw={1.6} />}
        </div>
        {has ? (
          <span data-press="wa-send" style={{ width: 34, height: 34, borderRadius: 17, background: WA.green, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: s.pressed === 'wa-send' ? 'scale(0.92)' : 'none' }}>
            <svg width={18} height={18} viewBox="0 0 24 24" style={{ display: 'block', marginLeft: 2 }}>
              <path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" fill="#FFFFFF" />
            </svg>
          </span>
        ) : (
          <span style={{ height: 34, display: 'flex', alignItems: 'center', gap: 16 }}>
            <Path d={I.camera} size={24} color={WA.icon} />
            <Path d={I.mic} size={23} color={WA.icon} />
          </span>
        )}
      </div>
    </div>
  );
}

function Wallpaper() {
  return (
    <div style={{ position: 'absolute', inset: 0, background: WA.wall }}>
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5, backgroundImage: 'radial-gradient(rgba(84,101,111,.16) 1.1px, transparent 1.4px), radial-gradient(rgba(84,101,111,.1) 1.6px, transparent 2px)', backgroundSize: '17px 17px, 41px 41px', backgroundPosition: '0 0, 9px 13px' }} />
    </div>
  );
}

function Md({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) =>
        i % 2 ? (
          <b key={i} style={{ fontWeight: 600 }}>
            {part}
          </b>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function FlowSheet({ s }: { s: WhatsAppState }) {
  const f = s.flow;
  const p = s.sheet;
  if (p <= 0) return null;
  return (
    <div data-wa-sheet style={{ position: 'absolute', left: 0, right: 0, top: SCREEN.top + 10, bottom: 0, zIndex: 11, background: '#FFFFFF', borderRadius: '12px 12px 0 0', transform: `translateY(${((1 - p) * 800).toFixed(1)}px)`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      <div style={{ height: 54, flexShrink: 0, display: 'flex', alignItems: 'center', padding: '0 14px', borderBottom: `0.5px solid ${WA.hair}` }}>
        <Path d={I.x} size={24} color={WA.icon} sw={2} />
        <p style={{ flex: 1, textAlign: 'center', ...t(17, 22, 600, WA.ink, DISPLAY) }}>{f.title}</p>
        <Path d={I.more} size={24} color={WA.icon} sw={3} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '16px 18px 0', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <Img src={staticFile('logos/lockup-violeta.svg')} style={{ width: 150, height: 51, objectFit: 'contain' }} />
        </div>
        <p style={t(22, 27, 700, WA.ink, DISPLAY)}>{f.heading}</p>
        <div style={{ ...t(15.5, 22, 400), display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span>{f.intro}</span>
          {f.steps.map((step, i) => (
            <span key={step}>
              {`${String(i + 1)}. `}
              <Md text={step} />
            </span>
          ))}
        </div>
        <p style={t(13, 17, 400, WA.meta)}>{f.caption}</p>
        <div data-wa-radios style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
          <p style={t(15, 20, 600)}>{f.label}</p>
          <div style={{ borderRadius: 10, border: `0.5px solid ${WA.hair}`, overflow: 'hidden' }}>
            {f.options.map((o, i) => {
              const on = o.id === s.choice;
              return (
                <div key={o.id} data-press={`wa-opt-${o.id}`} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 14px', borderTop: i ? `0.5px solid ${WA.hair}` : 'none', background: s.pressed === `wa-opt-${o.id}` ? '#F0F2F5' : '#FFFFFF' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={t(16, 21, 400)}>{o.title}</p>
                    <p style={t(13.5, 18, 400, WA.meta)}>{o.description}</p>
                  </div>
                  <span style={{ width: 22, height: 22, borderRadius: 11, boxSizing: 'border-box', border: `2px solid ${on ? WA.green : '#B7C0C5'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <span style={{ width: 11, height: 11, borderRadius: 6, background: WA.green }} /> : null}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div style={{ flexShrink: 0, padding: `10px 18px ${String(SCREEN.bottom - 6)}px`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <div data-press="wa-footer" style={{ alignSelf: 'stretch', height: 46, borderRadius: 23, background: WA.green, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: s.pressed === 'wa-footer' ? 0.85 : 1 }}>
          <span style={t(16, 20, 600, '#FFFFFF')}>{f.footer}</span>
        </div>
        <p style={t(12, 16, 400, WA.meta)}>
          {`${f.managed} `}
          <span style={{ color: WA.link }}>{f.more}</span>
        </p>
      </div>
    </div>
  );
}

export function WhatsAppChat({ s }: { s: WhatsAppState }) {
  const back = s.sheet;
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000000', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', transform: `translateY(${(back * 8).toFixed(2)}px) scale(${(1 - back * 0.07).toFixed(4)})`, transformOrigin: '50% 0', borderRadius: back * 12 }}>
        <Header s={s} />
        <div data-pane="wa-thread" style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
          <Wallpaper />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', paddingBottom: 8 }}>
            {s.items.map((item) =>
              item.p <= 0 ? null : (
                <Grow key={item.id} p={item.p} est={estimate(item)}>
                  <div style={{ paddingTop: item.kind === 'day' ? 6 : 4, paddingBottom: item.kind === 'day' ? 6 : 2 }}>
                    {item.kind === 'day' ? <DayChip label={item.label} /> : item.kind === 'text' ? <TextMsg item={item} /> : item.kind === 'doc' ? <DocMsg item={item} /> : <FlowMsg item={item} pressed={s.pressed === 'wa-flow'} />}
                  </div>
                </Grow>
              ),
            )}
          </div>
        </div>
        <Composer s={s} />
        <div style={{ position: 'absolute', inset: 0, background: '#000000', opacity: back * 0.35, pointerEvents: 'none', zIndex: 10 }} />
      </div>
      <FlowSheet s={s} />
    </div>
  );
}
