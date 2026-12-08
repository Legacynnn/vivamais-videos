import { APP_BEATS } from './app-beats';
import { BASE_BEATS, type BeatDef } from './beats';

export const BEATS: BeatDef[] = [...BASE_BEATS, ...APP_BEATS];

export const beatOf = (id?: string) => BEATS.find((b) => b.id === id);
