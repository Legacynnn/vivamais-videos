import type { TalkBundle } from './bundle';
import d0 from '../../talks/medico-ia.json';
import d0w0 from '../../talks/medico-ia/gancho.words.json';
import d0w1 from '../../talks/medico-ia/corpo-a.words.json';
import d0w2 from '../../talks/medico-ia/corpo-b.words.json';

export const TALKS = [
  { doc: d0, words: { 'gancho': d0w0, 'corpo-a': d0w1, 'corpo-b': d0w2 } }
] as unknown as TalkBundle[];
