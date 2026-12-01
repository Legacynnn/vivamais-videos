import { useFilmFrame } from '../kit/film';
import * as site from '../../gen/site.cjs';
import { FONT } from '../kit/brand';
import { EASE, clamp01, lerp, progress } from '../kit/motion';

const { AiOrb, icons } = site;
const { AlertTriangleIcon, CheckCircleIcon, CheckIcon } = icons;

export const ASK = 'Cefaleia tensional, alergia a ibuprofeno: paracetamol resolve?';
export const STEP_FRAMES = 26;
export const STEP_COUNT = 5;
export const REPORT_AT = STEP_FRAMES * STEP_COUNT;

export type Evidence = {
  journal: string;
  kind: string;
  finding: string;
  detail: string;
  backs: boolean;
  tag?: string;
  hero?: boolean;
  pmid: string;
  query: string;
  url: string;
};

export const NEUROLOGY: Evidence = {
  journal: 'Neurology, 2019',
  kind: 'lista SNNOOP10',
  finding: 'Triagem por sinais de alerta pode evitar neuroimagem desnecessária.',
  detail: 'Neurology, 2019 · lista SNNOOP10',
  backs: true,
  pmid: '30587518',
  query: 'red and orange flags secondary headaches SNNOOP10',
  url: 'https://pubmed.ncbi.nlm.nih.gov/30587518/',
};

export const PARACETAMOL: Evidence = {
  journal: 'Cochrane, 2016',
  kind: 'revisão sistemática, 23 estudos',
  finding: 'Paracetamol · alívio em 2 h',
  detail: 'Cochrane, 2016 · benefício pequeno (NNT 22)',
  backs: true,
  hero: true,
  pmid: '27306653',
  query: 'paracetamol[ti] AND tension-type headache[ti]',
  url: 'https://pubmed.ncbi.nlm.nih.gov/27306653/',
};

export const IBUPROFEN: Evidence = {
  journal: 'Cochrane, 2015',
  kind: 'revisão sistemática, 12 estudos',
  finding: 'Ibuprofeno · alívio em 2 h',
  detail: 'Cochrane, 2015 · NNT 14',
  backs: false,
  tag: 'Contraindicado: alergia',
  pmid: '26230487',
  query: 'ibuprofen[ti] AND tension-type headache[ti]',
  url: 'https://pubmed.ncbi.nlm.nih.gov/26230487/',
};

export const REPORT_ROWS: readonly Evidence[] = [PARACETAMOL, IBUPROFEN, NEUROLOGY];

const STEPS: readonly { label: string; detail: string; result: Evidence | null }[] = [
  { label: 'Montando o plano', detail: '3 frentes de busca para este caso', result: null },
  { label: 'Buscando sinais de alarme', detail: NEUROLOGY.query, result: NEUROLOGY },
  { label: 'Buscando tratamento', detail: PARACETAMOL.query, result: PARACETAMOL },
  { label: 'Buscando alternativas', detail: IBUPROFEN.query, result: IBUPROFEN },
  { label: 'Cruzando com o caso', detail: 'Anamnese, ficha e alergia', result: null },
];

const INK = '#17151e';
const INK_500 = '#6b6877';
const INK_700 = '#3f3c4b';

export function PubmedLogo({ height }: { height: number }) {
  return (
    <svg viewBox="0 0 123.1 43.691" height={height} style={{ display: 'block' }}>
      <path fill="#231F1F" d="M50.487,2.04v29.034c0,0,11.162-1.299,11.162,9.604V13.201C61.649,2.818,50.487,2.04,50.487,2.04" />
      <path fill="#AAAAAA" d="M55.715,0v25.547c0,0,6.162,1.189,6.162,12.091c0,10.903,0.031-20.283,0.031-26.124C61.909,1.132,55.715,0,55.715,0" />
      <path fill="#3978AD" d="M62.077,12.941v26.422c0,0,5.359-15.01,27.887,4.328c0-7.008,0.043-24.683,0.043-30.525C67.739-3.057,62.077,12.941,62.077,12.941" />
      <path fill="#3978AD" d="M0,32.718h5v-6.399h2.848c4.388,0,6.852-1.996,6.852-6.55c0-4.427-2.869-6.349-7.018-6.349H0V32.718z M5,17.419h0.853c1.965,0,3.646,0.027,3.646,2.503c0,2.396-1.81,2.396-3.646,2.396H5V17.419z" />
      <path fill="#3978AD" d="M16.699,19.619v7.871c0,4.304,3.073,5.629,7.05,5.629c3.977,0,7.051-1.324,7.051-5.629v-7.871h-4.7v6.974c0,1.654-0.414,2.825-2.351,2.825s-2.35-1.171-2.35-2.825v-6.974H16.699z" />
      <path fill="#3978AD" d="M33.6,32.718h4.7v-1.459h0.051c0.841,1.282,2.42,1.859,3.949,1.859c3.898,0,6.6-3.225,6.6-7.013c0-3.764-2.677-6.988-6.549-6.988c-1.503,0-3.057,0.574-4.05,1.747v-9.347h-4.7L33.6,32.718z M41.1,23.118c1.897,0,3,1.378,3,3.014c0,1.688-1.102,2.986-3,2.986c-1.897,0-3-1.298-3-2.986C38.1,24.496,39.202,23.118,41.1,23.118L41.1,23.118z" />
      <polygon fill="#FFFFFF" points="64.2,32.718 69.192,32.718 70.805,21.607 70.856,21.607 75.286,32.718 77.284,32.718 81.918,21.607 81.969,21.607 83.377,32.718 88.399,32.718 85.477,13.419 80.485,13.419 76.336,23.733 72.418,13.419 67.477,13.419" />
      <path fill="#3978AD" d="M96.7,24.218c0.281-1.374,1.408-2.1,2.764-2.1c1.254,0,2.406,0.83,2.639,2.1H96.7z M106.426,26.431c0-4.49-2.65-7.313-7.227-7.313c-4.293,0-7.299,2.636-7.299,7.013c0,4.53,3.264,6.987,7.637,6.987c3.008,0,5.965-1.406,6.711-4.5h-4.492c-0.512,0.869-1.23,1.201-2.23,1.201c-1.924,0-2.926-1.019-2.926-2.901h9.826V26.431z" />
      <path fill="#3978AD" d="M118.399,32.718h4.701v-21.2h-4.701v9.347c-0.969-1.173-2.549-1.747-4.051-1.747c-3.873,0-6.549,3.225-6.549,6.987c0,3.762,2.727,7.012,6.6,7.012c1.527,0,3.133-0.578,3.947-1.859h0.053V32.718z M115.6,23.118c1.896,0,3,1.378,3,3.014c0,1.688-1.102,2.986-3,2.986c-1.896,0-3-1.298-3-2.986C112.6,24.496,113.702,23.118,115.6,23.118L115.6,23.118z" />
    </svg>
  );
}

function Shimmer({ frame, children }: { frame: number; children: string }) {
  const at = 140 - ((frame * 4) % 220);
  return (
    <span
      style={{
        backgroundImage: 'linear-gradient(100deg, rgb(255 255 255 / 0.55) 35%, #fff 50%, rgb(255 255 255 / 0.55) 65%)',
        backgroundSize: '240% 100%',
        backgroundPosition: `${String(at)}% 0`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
      }}
    >
      {children}
    </span>
  );
}

function Step({ index, state, frame, from }: { index: number; state: 'waiting' | 'working' | 'done'; frame: number; from: number }) {
  const step = STEPS[index];
  const doneAt = from + STEP_FRAMES * (index + 1);
  const slide = EASE.out(clamp01((frame - doneAt) / 12));
  const opacity = state === 'waiting' ? 0.3 : 1;
  return (
    <li style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minHeight: 0, opacity }}>
      <span
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          background: state === 'done' ? '#7e3bed' : 'rgb(255 255 255 / 0.9)',
          color: 'white',
          boxShadow: state === 'done' ? '0 0 0 1.5px rgb(255 255 255 / 0.85)' : 'none',
        }}
      >
        {state === 'done' ? <CheckIcon size={13} strokeWidth={2.8} /> : null}
        {state === 'working' ? <span style={{ width: 8, height: 8, borderRadius: 4, background: '#7e3bed', transform: `scale(${String(0.75 + 0.25 * Math.sin(frame / 3))})` }} /> : null}
      </span>
      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1, lineHeight: 1.15 }}>
        <span style={{ fontFamily: FONT.body, fontSize: 17, color: 'white', width: 'fit-content' }}>
          {state === 'working' ? <Shimmer frame={frame}>{step.label}</Shimmer> : step.label}
        </span>
        <span style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 11.5, color: '#bc9cf7', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{step.detail}</span>
      </span>
      {step.result && state === 'done' ? (
        <a
          href={step.result.url}
          style={{
            height: 28,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            padding: '0 12px',
            borderRadius: 14,
            background: 'white',
            color: '#231f20',
            fontFamily: FONT.body,
            fontWeight: 500,
            fontSize: 15,
            opacity: slide,
            transform: `translateX(${String((1 - slide) * 18)}px) scale(${String(0.92 + 0.08 * slide)})`,
          }}
        >
          {step.result.journal}
        </a>
      ) : null}
    </li>
  );
}

function ReportRow({ row, index, open, local }: { row: Evidence; index: number; open: boolean; local: number }) {
  const rise = open ? EASE.out(clamp01((local - (REPORT_AT + 8 + index * 7)) / 13)) : 0;
  const Verdict = row.backs ? CheckCircleIcon : AlertTriangleIcon;
  return (
    <div
      data-hero={row.hero ? '' : undefined}
      style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, width: '100%', padding: '6px 0', opacity: rise, transform: `translateY(${String((1 - rise) * 10)}px)` }}
    >
      <span style={{ width: 20, height: 20, borderRadius: 6, background: '#7e3bed', color: 'white', fontSize: 12, fontWeight: 500, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{index + 1}</span>
      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flexGrow: 1, lineHeight: 1.25 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontFamily: FONT.body, fontSize: 15, color: INK, fontWeight: row.hero ? 500 : 400 }}>{row.finding}</span>
          {row.tag ? (
            <span style={{ height: 22, display: 'flex', alignItems: 'center', padding: '0 9px', borderRadius: 11, background: '#fdecec', color: '#c53035', fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap' }}>{row.tag}</span>
          ) : null}
        </span>
        <a href={row.url} style={{ fontFamily: FONT.body, fontSize: 12.5, color: INK_500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {row.detail}
          <span style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 11, marginLeft: 8, opacity: 0.8 }}>PMID {row.pmid}</span>
        </a>
      </span>
      <Verdict size={17} style={{ flexShrink: 0, color: row.backs ? '#7e3bed' : '#e5484d' }} />
    </div>
  );
}

function Report({ local }: { local: number }) {
  const open = local >= REPORT_AT;
  const lift = open ? EASE.out(clamp01((local - REPORT_AT) / 19)) : 0;
  const limit = open ? EASE.out(clamp01((local - (REPORT_AT + 35)) / 13)) : 0;
  return (
    <article
      aria-hidden={!open}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: -20,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        padding: '14px 18px 24px',
        borderRadius: '18px 18px 0 0',
        background: 'white',
        boxShadow: '0 -14px 30px -18px rgb(53 14 111 / 0.45)',
        transform: `translateY(${String((1 - lift) * 106)}%)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT.body, fontSize: 13, color: INK_700 }}>
        <span>Relatório</span>
        <span style={{ marginLeft: 'auto', display: 'flex' }}>
          <PubmedLogo height={16} />
        </span>
        <span style={{ color: INK_500 }}>{REPORT_ROWS.length} fontes citadas</span>
      </div>
      <p style={{ margin: 0, fontFamily: FONT.display, fontWeight: 500, fontSize: 21, lineHeight: 1.2, letterSpacing: '-0.01em', color: INK }}>Cefaleia tensional, sem sinais de alarme</p>
      <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', flexGrow: 0, minHeight: 0 }}>
        {REPORT_ROWS.map((row, index) => (
          <li key={row.pmid} style={{ display: 'flex', minHeight: 66, borderTop: index === 0 ? 'none' : '1px solid #ecebef' }}>
            <ReportRow row={row} index={index} open={open} local={local} />
          </li>
        ))}
      </ol>
      <p style={{ margin: 0, fontFamily: FONT.body, fontSize: 15, lineHeight: 1.3, color: INK_700, opacity: limit, transform: `translateY(${String((1 - limit) * 6)}px)` }}>
        Limite: benefício modesto, em cefaleia episódica frequente.
      </p>
    </article>
  );
}

export function SourcesBody({ from, frame: given }: { from: number; frame?: number }) {
  const current = useFilmFrame();
  const frame = given ?? current;
  const local = frame - from;
  const started = local < 0 ? 0 : Math.min(STEP_COUNT, Math.floor(local / STEP_FRAMES) + 1);
  const open = local >= REPORT_AT;
  const bar = progress(frame, from + STEP_FRAMES * Math.max(0, started - 1), from + STEP_FRAMES * started, EASE.out);
  const shown = lerp(Math.max(0, started - 1), started, bar) / STEP_COUNT;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: '100%' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flexShrink: 0 }}>
          <AiOrb state={open ? 'idle' : 'thinking'} size={30} />
          <p style={{ margin: 0, minWidth: 0, flexGrow: 1, borderRadius: '16px 4px 16px 16px', background: 'white', padding: '7px 12px', fontFamily: FONT.body, fontSize: 16, lineHeight: 1.28, color: INK }}>{ASK}</p>
        </div>
        <div aria-hidden style={{ height: 3, flexShrink: 0, overflow: 'hidden', borderRadius: 2, background: 'rgb(255 255 255 / 0.16)' }}>
          <span style={{ display: 'block', height: '100%', transformOrigin: '0 50%', borderRadius: 2, background: '#bc9cf7', transform: `scaleX(${String(open ? 1 : shown)})` }} />
        </div>
        <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', flexGrow: 1, minHeight: 0 }}>
          {STEPS.map((step, index) => {
            const done = index < started - 1 || open;
            const working = index === started - 1 && !open;
            return <Step key={step.label} index={index} frame={frame} from={from} state={done ? 'done' : working ? 'working' : 'waiting'} />;
          })}
        </ol>
      </div>
      <Report local={local} />
    </div>
  );
}

export function SourcesCard({ from, frame: given, badge = true }: { from: number; frame?: number; badge?: boolean }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%', gap: 10, padding: '12px 18px 0' }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        <span style={{ fontFamily: FONT.display, fontWeight: 500, fontSize: 17, color: 'white', letterSpacing: '-0.01em' }}>Pesquisa com fontes</span>
        <span style={{ fontFamily: FONT.body, fontSize: 12.5, color: '#bc9cf7' }}>PubMed</span>
        {badge ? (
          <span style={{ marginLeft: 'auto', height: 24, display: 'flex', alignItems: 'center', padding: '0 10px', borderRadius: 12, background: 'white', color: '#5a1bb8', fontFamily: FONT.body, fontWeight: 600, fontSize: 12.5 }}>Em breve</span>
        ) : null}
      </header>
      <div style={{ position: 'relative', flexGrow: 1, minHeight: 0 }}>
        <SourcesBody from={from} frame={given} />
      </div>
    </div>
  );
}
