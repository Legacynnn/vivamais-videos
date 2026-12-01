import { getAgentRunChunks, getAgentRunReveal } from '@/components/remocn/agent-run';

const cache = new Map<string, ReturnType<typeof getAgentRunChunks>>();

function chunks(text: string, seed: number) {
  const key = `${String(seed)}:${text}`;
  let found = cache.get(key);
  if (!found) {
    found = getAgentRunChunks(text, seed, 'answer');
    cache.set(key, found);
  }
  return found;
}

export const streamLength = (text: string, seed = 1) => chunks(text, seed).at(-1)?.at ?? 0;

export const streamEnd = (text: string, from: number, seed = 1) => from + streamLength(text, seed);

export function streamed(text: string, frame: number, from: number, to?: number, seed = 1): string {
  if (frame < from) return '';
  const list = chunks(text, seed);
  const natural = streamLength(text, seed);
  const scale = to === undefined || natural === 0 ? 1 : (to - from) / natural;
  return text.slice(0, getAgentRunReveal(list, (frame - from) / scale));
}

export const streaming = (text: string, frame: number, from: number, to?: number, seed = 1) => {
  const shown = streamed(text, frame, from, to, seed);
  return shown.length > 0 && shown.length < text.length;
};
