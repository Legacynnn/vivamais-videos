import { Img, staticFile } from 'remotion';
import { C, FONT } from '../kit/brand';
import { RECEITA } from '../kit/story';
import { StatusIcons } from './PhoneShell';

const INK = '#17151E';
const MUTED = '#6B6876';
const HAIR = '#DCDAE0';
const PAGE_W = 595;
const PAGE_H = 842;
const DOC_W = 366;

const QR = Array.from({ length: 21 * 21 }, (_, index) => {
  const x = index % 21;
  const y = Math.floor(index / 21);
  const finder = (cx: number, cy: number) => (x >= cx && x < cx + 7 && y >= cy && y < cy + 7 ? Math.max(Math.abs(x - cx - 3), Math.abs(y - cy - 3)) !== 2 : null);
  return { x, y, on: finder(0, 0) ?? finder(14, 0) ?? finder(0, 14) ?? (x * 7 + y * 13 + x * y) % 5 < 2 };
});

const mono = 'IBM Plex Mono, monospace';

function Label({ children }: { children: string }) {
  return <div style={{ fontSize: 8, lineHeight: 1.4, color: MUTED }}>{children}</div>;
}

export function ReceitaPage() {
  return (
    <div data-pane="receita" style={{ position: 'relative', overflow: 'hidden', background: 'white', width: DOC_W, height: (DOC_W / PAGE_W) * PAGE_H, boxShadow: '0 6px 20px rgb(23 21 30 / 0.12)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: PAGE_W, height: PAGE_H, transformOrigin: '0 0', transform: `scale(${DOC_W / PAGE_W})`, padding: '51px 62px', boxSizing: 'border-box', fontFamily: FONT.body, fontSize: 10, lineHeight: 1.55, color: INK }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <Img src={staticFile('logos/lockup-violeta.svg')} style={{ height: 26 }} />
            <div style={{ marginTop: 5, fontSize: 7.5, color: MUTED }}>Telemedicina · vivamaisdoc.com.br</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 15, lineHeight: 1.2, fontWeight: 600 }}>Receita médica</div>
            <div style={{ marginTop: 2, fontSize: 9.5, color: MUTED }}>Receita simples</div>
            <div style={{ marginTop: 6, fontSize: 8, color: MUTED }}>
              Documento <span style={{ fontFamily: mono }}>8F3A21C4</span> · Emitido em 13/08/2026 15:02
            </div>
          </div>
        </div>
        <div style={{ marginTop: 22 }}>
          <Label>Nº do prontuário</Label>
          <div style={{ fontSize: 9, fontFamily: mono }}>000482</div>
        </div>
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', gap: 18 }}>
          <div>
            <Label>Profissional</Label>
            <div style={{ marginTop: 2, fontSize: 11, fontWeight: 600 }}>Dra. Júlia Andrade</div>
            <div style={{ fontSize: 9, lineHeight: 1.5 }}>CRM-SP 123456</div>
            <div style={{ fontSize: 9, lineHeight: 1.5 }}>Clínica geral</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Label>Paciente</Label>
            <div style={{ marginTop: 2, fontSize: 11, fontWeight: 600 }}>Maria Lima</div>
            <div style={{ fontSize: 9, lineHeight: 1.5 }}>34 anos · Feminino</div>
          </div>
        </div>
        <div style={{ marginTop: 14 }}>
          <Label>Consulta</Label>
          <div style={{ fontSize: 9 }}>13/08/2026 14:30 · Online · 22 min</div>
        </div>
        <div style={{ marginTop: 18, borderTop: `1px solid ${HAIR}` }} />
        <div style={{ marginTop: 22 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, marginBottom: 8 }}>Medicamentos prescritos</div>
          <div style={{ display: 'flex', fontSize: 8, color: MUTED, paddingBottom: 5, borderBottom: `1px solid ${HAIR}` }}>
            <span style={{ width: 18 }}>#</span>
            <span style={{ width: '42%' }}>Medicamento</span>
            <span style={{ width: '32%' }}>Posologia</span>
            <span style={{ width: '14%' }}>Duração</span>
            <span style={{ flex: 1, textAlign: 'right' }}>Quantidade</span>
          </div>
          <div style={{ display: 'flex', paddingTop: 9 }}>
            <span style={{ width: 18, fontSize: 9, color: MUTED }}>1</span>
            <span data-med style={{ width: '42%', paddingRight: 10, boxSizing: 'border-box' }}>
              <div style={{ fontWeight: 600 }}>{RECEITA.drug}</div>
              <div style={{ fontSize: 9, color: MUTED }}>Comprimido · 750 mg</div>
            </span>
            <span style={{ width: '32%', paddingRight: 10, boxSizing: 'border-box' }}>{RECEITA.patientText.split('. ')[0]}.</span>
            <span style={{ width: '14%' }}>—</span>
            <span style={{ flex: 1, textAlign: 'right' }}>1 caixa</span>
          </div>
        </div>
        <div data-sign style={{ position: 'absolute', left: 62, right: 62, bottom: 68, paddingTop: 12, borderTop: `1px solid ${HAIR}`, display: 'flex', gap: 14 }}>
          <svg viewBox="0 0 21 21" width={58} height={58}>
            {QR.filter((cell) => cell.on).map((cell) => (
              <rect key={`${cell.x}-${cell.y}`} x={cell.x} y={cell.y} width={1} height={1} fill="#111" />
            ))}
          </svg>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 8, lineHeight: 1.5 }}>Assinado digitalmente pelo profissional identificado no cabeçalho, com certificado ICP-Brasil vinculado ao registro profissional. Válido somente com assinatura digital ICP-Brasil (MP 2.200-2/2001).</div>
            <div style={{ marginTop: 5, fontSize: 7.5, color: MUTED }}>
              Código de validação: <b style={{ fontFamily: mono, color: INK }}>K7Q29XWD</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PhoneDoc() {
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#f4f3f7', fontFamily: FONT.body, color: INK }}>
      <StatusIcons color={INK} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 54, height: 56, paddingLeft: 20, paddingRight: 8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', background: 'white' }}>
        <span style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 15, lineHeight: '20px', fontWeight: 500 }}>Receita · Dra. Júlia Andrade</span>
          <span style={{ fontSize: 12, lineHeight: '16px', color: MUTED }}>Gerado em 13/08/2026 15:02</span>
        </span>
        <span style={{ width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', color: C.violet700, fontSize: 18 }}>↗</span>
        <span style={{ width: 40, height: 40, borderRadius: 20, display: 'grid', placeItems: 'center', fontSize: 20 }}>×</span>
      </div>
      <div style={{ position: 'absolute', left: 12, top: 122 }}>
        <ReceitaPage />
      </div>
    </div>
  );
}
