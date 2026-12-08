import type { TalkDoc, Word } from './schema';

export type TalkBundle = { doc: TalkDoc; words: Record<string, Word[]> };
