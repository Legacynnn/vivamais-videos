import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArrowUp01Icon, CallEnd01Icon, ClipboardIcon, MicIcon, MoreHorizontalIcon, Video01Icon } from '@hugeicons/core-free-icons';
import { StatusIcons } from '../../jornada/ports/PhoneShell';
import { MARIA_CLIP } from '../../jornada/kit/story';
import { HugeIcon, type IconData } from './HugeIcon';
import { F, SCREEN, T } from './mobile';

export type CallWindowState = {
  t: number;
  videoTime: number;
  mount: number;
  drag: number;
  band: number;
  bandY: number;
  compact: number;
  clock: string;
  statusLight: boolean;
};

export const CALL_WINDOW_SAMPLE: CallWindowState = {
  t: 220,
  videoTime: 4,
  mount: 1,
  drag: 0,
  band: 0,
  bandY: 111,
  compact: 0,
  clock: '00:07',
  statusLight: true,
};

const PIP = { x: 274, y: 624, w: 100, h: 140, r: 16 };
const BAND_MARGIN = 12;
const BAND_RADIUS = 24;
const BAND_COMPACT_HEIGHT = 96;
const BAND_THUMB_INSET = 6;
const BAND_THUMB_WIDTH = 64;
const BAND_W = SCREEN.w - BAND_MARGIN * 2;
const BAND_FULL_H = Math.round((BAND_W * 9) / 16);
const SWIPE_COMMIT = 96;
const LIFT_RESIST = 0.55;
const MAX_LIFT = 140;
const LIFT_SCALE = 0.06;
const CONTROLS_HEIGHT = 64 + 8 + 16 + 24;
const GRABBER_GAP = 8;
const WHITE_18 = 'rgb(255 255 255 / 0.18)';

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const unit = (v: number) => Math.min(1, Math.max(0, v));

export function callWindowRect(s: Pick<CallWindowState, 'mount' | 'band' | 'bandY' | 'compact'>) {
  const m = unit(s.mount);
  const b = unit(s.band);
  const base = { x: mix(PIP.x, 0, m), y: mix(PIP.y, 0, m), w: mix(PIP.w, SCREEN.w, m), h: mix(PIP.h, SCREEN.h, m), r: mix(PIP.r, 0, m) };
  const bandH = BAND_COMPACT_HEIGHT + (BAND_FULL_H - BAND_COMPACT_HEIGHT) * (1 - unit(s.compact));
  return {
    x: mix(base.x, BAND_MARGIN, b),
    y: mix(base.y, s.bandY, b),
    w: mix(base.w, BAND_W, b),
    h: mix(base.h, bandH, b),
    r: mix(base.r, BAND_RADIUS, b),
  };
}

function Maria({ seconds }: { seconds: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clip = ((seconds % MARIA_CLIP.seconds) + MARIA_CLIP.seconds) % MARIA_CLIP.seconds;
  return (
    <Sequence from={frame - Math.round(clip * fps)} layout="none">
      <OffthreadVideo src={staticFile('jornada/maria-call.mp4')} muted style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '88% 40%' }} />
    </Sequence>
  );
}

function Control({ icon, caption, ground, ink, press }: { icon: IconData; caption: string; ground: string; ink: string; press?: string }) {
  return (
    <div style={{ width: 76, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div data-press={press} style={{ width: 64, height: 64, borderRadius: 32, background: ground, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <HugeIcon icon={icon} size={26} color={ink} />
      </div>
      <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 12, lineHeight: '16px', color: 'rgb(255 255 255 / 0.85)', whiteSpace: 'nowrap' }}>{caption}</span>
    </div>
  );
}

const shadow = '0 1px 3px rgb(0 0 0 / 0.4)';

export function CallWindow({ s }: { s: CallWindowState }) {
  const rect = callWindowRect(s);
  const m = unit(s.mount);
  const b = unit(s.band);
  const compact = unit(s.compact);
  const up = Math.max(0, s.drag);
  const liftY = -Math.min(MAX_LIFT, up * LIFT_RESIST);
  const liftScale = 1 - LIFT_SCALE * unit(up / SWIPE_COMMIT);
  const hintOpacity = unit(up / SWIPE_COMMIT);
  const chromeOpacity = unit((m - 0.55) / 0.45) * (1 - unit(b * 4));
  const bandChrome = unit(b * 2 - 0.4);
  const shrink = compact;
  const inset = BAND_THUMB_INSET * shrink;
  const videoWidth = mix(BAND_W, BAND_THUMB_WIDTH, shrink);
  const vLeft = inset * b;
  const vTop = inset * b;
  const vRight = Math.max(0, BAND_W - inset - videoWidth) * b;
  const vRadius = (BAND_RADIUS - BAND_THUMB_INSET) * shrink * b;
  const selfFull = { x: SCREEN.w - 16 - 96, y: SCREEN.top, w: 96, h: 128, r: 16 };
  const selfBand = { x: BAND_W - 10 - 54, y: 10, w: 54, h: 72, r: 12 };
  const self = { x: mix(selfFull.x, selfBand.x, b), y: mix(selfFull.y, selfBand.y, b), w: mix(selfFull.w, selfBand.w, b), h: mix(selfFull.h, selfBand.h, b), r: mix(selfFull.r, selfBand.r, b) };
  const selfOpacity = unit((m - 0.7) / 0.3) * (1 - compact * b);
  const statusOpacity = m * (1 - unit(b * 4));
  const ink = s.statusLight ? '#FFFFFF' : T.ink950;

  return (
    <>
      <div data-statusbar style={{ position: 'absolute', left: 0, top: 0, width: SCREEN.w, height: SCREEN.top, zIndex: 100000, pointerEvents: 'none', opacity: statusOpacity }}>
        <span style={{ position: 'absolute', left: 38, top: 14, fontFamily: F.text, fontWeight: 600, fontSize: 16, lineHeight: '22px', color: ink, letterSpacing: -0.2 }}>14:42</span>
        <StatusIcons color={ink} />
      </div>
      <div
        data-pane="call"
        style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: rect.r, background: T.ink950, overflow: 'hidden', zIndex: 99999 }}
      >
        <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }}>
          <div style={{ position: 'absolute', left: vLeft, top: vTop, bottom: vTop, right: vRight, borderRadius: vRadius, overflow: 'hidden', transform: `translateY(${String(liftY)}px) scale(${String(liftScale)})`, transformOrigin: '50% 50%' }}>
            <Maria seconds={s.videoTime} />
          </div>
          <div style={{ position: 'absolute', left: vLeft, top: vTop, bottom: vTop, right: vRight, transform: `translateY(${String(liftY)}px) scale(${String(liftScale)})`, transformOrigin: '50% 50%', pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', left: self.x - vLeft, top: self.y - vTop, width: self.w, height: self.h, borderRadius: self.r, overflow: 'hidden', background: '#17151E', opacity: selfOpacity, boxShadow: `inset 0 0 0 0.5px rgb(255 255 255 / ${String(0.3 * (1 - b))})` }}>
              <Img src={staticFile('prontuario/julia.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 30%' }} />
            </div>
          </div>
        </div>

        <div style={{ position: 'absolute', inset: 0, opacity: chromeOpacity }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: SCREEN.top + 96, background: 'linear-gradient(rgb(0 0 0 / 0.5), rgb(0 0 0 / 0))' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: SCREEN.bottom + CONTROLS_HEIGHT + 32, background: 'linear-gradient(rgb(0 0 0 / 0), rgb(0 0 0 / 0.55))' }} />
          <div style={{ position: 'absolute', left: 20, right: 16, top: SCREEN.top + 8, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: F.text, fontWeight: 700, fontSize: 17, lineHeight: '22px', color: '#fff', textShadow: shadow }}>Maria Lima</div>
              <div style={{ fontFamily: F.text, fontWeight: 400, fontSize: 13, lineHeight: '18px', color: 'rgb(255 255 255 / 0.8)', textShadow: shadow, fontVariantNumeric: 'tabular-nums' }}>{s.clock}</div>
            </div>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: WHITE_18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <HugeIcon icon={MoreHorizontalIcon as IconData} size={22} color="#fff" />
            </div>
          </div>
          <div data-press="grabber" style={{ position: 'absolute', left: (SCREEN.w - 36) / 2, bottom: SCREEN.bottom + CONTROLS_HEIGHT + GRABBER_GAP, width: 36, height: 5, borderRadius: 2.5, background: 'rgb(255 255 255 / 0.55)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: SCREEN.bottom + CONTROLS_HEIGHT + GRABBER_GAP + 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, opacity: hintOpacity }}>
            <HugeIcon icon={ArrowUp01Icon as IconData} size={18} color="#fff" strokeWidth={2.25} />
            <span style={{ fontFamily: F.text, fontWeight: 500, fontSize: 13, lineHeight: '18px', color: '#fff', textShadow: shadow }}>Solte para abrir o prontuário</span>
          </div>
          <div style={{ position: 'absolute', left: 16, right: 16, bottom: SCREEN.bottom + 24, display: 'flex', justifyContent: 'space-evenly' }}>
            <Control icon={MicIcon as IconData} caption="Microfone" ground={WHITE_18} ink="#fff" press="call-mic" />
            <Control icon={Video01Icon as IconData} caption="Câmera" ground={WHITE_18} ink="#fff" press="call-camera" />
            <Control icon={ClipboardIcon as IconData} caption="Prontuário" ground={WHITE_18} ink="#fff" press="call-record" />
            <Control icon={CallEnd01Icon as IconData} caption="Desligar" ground={T.destructive} ink="#fff" press="call-hangup" />
          </div>
        </div>

        <div style={{ position: 'absolute', inset: 0, opacity: bandChrome * (1 - compact), pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 72, background: 'linear-gradient(rgb(0 0 0 / 0), rgb(0 0 0 / 0.5))' }} />
          <div style={{ position: 'absolute', left: 14, right: 80, bottom: 14, fontFamily: F.text, fontWeight: 700, fontSize: 15, lineHeight: '20px', color: '#fff', textShadow: shadow, whiteSpace: 'nowrap' }}>Maria</div>
          <div style={{ position: 'absolute', left: (BAND_W - 36) / 2, bottom: 6, width: 36, height: 4, borderRadius: 2, background: 'rgb(255 255 255 / 0.55)' }} />
        </div>

        <div style={{ position: 'absolute', top: 0, bottom: 0, left: BAND_THUMB_INSET * 2 + BAND_THUMB_WIDTH, width: BAND_W - (BAND_THUMB_INSET * 2 + BAND_THUMB_WIDTH) - 10, display: 'flex', alignItems: 'center', gap: 8, opacity: bandChrome * compact }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: F.text, fontWeight: 700, fontSize: 15, lineHeight: '20px', color: '#fff', whiteSpace: 'nowrap' }}>Maria</div>
            <div style={{ fontFamily: F.text, fontWeight: 400, fontSize: 13, lineHeight: '18px', color: 'rgb(255 255 255 / 0.7)', fontVariantNumeric: 'tabular-nums' }}>{s.clock}</div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgb(255 255 255 / 0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HugeIcon icon={MicIcon as IconData} size={18} color="#fff" />
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: T.destructive, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HugeIcon icon={CallEnd01Icon as IconData} size={18} color="#fff" />
          </div>
        </div>
      </div>
    </>
  );
}
