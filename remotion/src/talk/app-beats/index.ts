import type { BeatDef } from '../beats';
import { CONSULTA_BEATS } from './consulta';
import { DESKTOP_BEATS } from './desktop';
import { DOC_BEATS } from './documentos';
import { FINAL_BEATS } from './final';
import { FLUXO_BEATS } from './fluxo';
import { MEDICO_SALA_BEATS } from './medico-sala';
import { PACIENTE_IA_BEATS } from './paciente-ia';
import { PACIENTE_ANTES_BEATS } from './paciente-antes';
import { PACIENTE_DEPOIS_BEATS } from './paciente-depois';
import { PACIENTE_IA2_BEATS } from './paciente-ia2';
import { RESUMO_BEATS } from './resumo';
import { TITULO_BEATS } from './titulo';

export const APP_BEATS: BeatDef[] = [...TITULO_BEATS, ...CONSULTA_BEATS, ...DOC_BEATS, ...DESKTOP_BEATS, ...RESUMO_BEATS, ...FINAL_BEATS, ...FLUXO_BEATS, ...PACIENTE_IA_BEATS, ...PACIENTE_IA2_BEATS, ...PACIENTE_ANTES_BEATS, ...PACIENTE_DEPOIS_BEATS, ...MEDICO_SALA_BEATS];
