import type { TalkBundle } from './bundle';
import d0 from '../../talks/medico-ia.json';
import d0w0 from '../../talks/medico-ia/gancho.words.json';
import d0w1 from '../../talks/medico-ia/corpo-a.words.json';
import d0w2 from '../../talks/medico-ia/corpo-b.words.json';
import d0w3 from '../../talks/medico-ia/parte-4.words.json';

export const TALKS = [
  { doc: d0, words: { 'gancho': d0w0, 'corpo-a': d0w1, 'corpo-b': d0w2, 'parte-4': d0w3 } }
] as unknown as TalkBundle[];
