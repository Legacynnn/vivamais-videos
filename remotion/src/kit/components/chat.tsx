import { useCurrentFrame } from 'remotion';
import { COLOR, EASE, ramp } from '../tokens';
import { Chip, Icon, Rise, TEXT } from './ui';

export function ChatExchange({ question, answer, from = 8, y = 680, w = 904 }: { question: string; answer: string; from?: number; y?: number; w?: number }) {
  const frame = useCurrentFrame();
  const aiAt = from + 26;
  const thinking = frame >= aiAt && frame < aiAt + 16;
  const words = answer.split(' ');
  const shown = Math.max(0, Math.min(words.length, Math.floor((frame - (aiAt + 16)) * 0.55)));
  const bubble = ramp(frame, from, from + 12, EASE.pop);
  return (
    <div style={{ position: 'absolute', left: (1080 - w) / 2, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 56 }}>
      <div style={{ alignSelf: 'flex-end', maxWidth: 640, opacity: bubble, transform: `translateY(${(1 - bubble) * 24}px) scale(${0.94 + 0.06 * bubble})`, transformOrigin: 'right bottom' }}>
        <div style={{ ...TEXT, background: COLOR.violet500, color: '#fff', fontSize: 40, lineHeight: 1.25, padding: '30px 40px', borderRadius: '44px 44px 12px 44px' }}>{question}</div>
        <div style={{ ...TEXT, fontSize: 26, color: COLOR.ink500, textAlign: 'right', marginTop: 12 }}>17:54</div>
      </div>
      {frame >= aiAt ? (
        <Rise from={aiAt} len={10} dist={16}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
            <Icon name="sparkle" size={34} color={COLOR.violet500} />
            <span style={{ ...TEXT, fontWeight: 500, fontSize: 30, color: COLOR.ink600 }}>Super Inteligência</span>
            <Chip size={22}>IA</Chip>
            <span style={{ ...TEXT, fontSize: 26, color: COLOR.ink500 }}>17:54</span>
          </div>
          {thinking ? (
            <div style={{ display: 'flex', gap: 10, height: 56, alignItems: 'center' }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ width: 16, height: 16, borderRadius: 8, background: COLOR.violet500, opacity: 0.3 + 0.7 * Math.abs(Math.sin((frame + i * 4) / 5)) }} />
              ))}
            </div>
          ) : (
            <div style={{ ...TEXT, fontSize: 40, lineHeight: 1.35 }}>
              {words.slice(0, shown).join(' ')}
            </div>
          )}
        </Rise>
      ) : null}
    </div>
  );
}

