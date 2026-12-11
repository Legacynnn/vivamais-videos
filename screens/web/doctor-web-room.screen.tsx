import { ConsultationRoom } from '@/components/doctor/consultation-room/ConsultationRoom';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { consultationId, roomChats, roomPhotos, roomQueries } from '@screens/fixtures/doctor-web-consultation';

export const meta = { audience: 'medico', device: 'desktop', title: 'Sala da consulta (web)', route: 'doctor/consultations/[id]/room' };

const base = { user: doctorMe, params: { id: consultationId }, pathname: `/doctor/consultations/${consultationId}/room`, queries: roomQueries, ...roomPhotos, vivaChats: roomChats };

export const states = {
  prontuario: { ...base, vivaChats: [] },
  ia: { ...base, press: ['Falar com a IA'] },
};

export { roomRects as rects } from '@screens/kit/doctor-web-rects';

export default function Screen() {
  try {
    window.localStorage.setItem('room-panels-intro:v1', '1');
  } catch {}
  return <ConsultationRoom id={consultationId} />;
}
