import { ConsultationRoom } from '@/components/doctor/consultation-room/ConsultationRoom';

import { doctorMe } from '@screens/fixtures/doctor-web';
import { consultationId, finalizeQueries, finalizeReviewQueries, roomPhotos } from '@screens/fixtures/doctor-web-consultation';

export const meta = { audience: 'medico', device: 'desktop', title: 'Finalizar consulta (web)', route: 'doctor/consultations/[id]/room' };

const base = { user: doctorMe, params: { id: consultationId }, pathname: `/doctor/consultations/${consultationId}/room`, queries: finalizeQueries, ...roomPhotos };

export const states = {
  revisar: { ...base, press: ['Finalizar'] },
  'revisao-ia': { ...base, queries: finalizeReviewQueries, press: ['Finalizar', 'Revisão da IAopcional'] },
};

export default function Screen() {
  try {
    window.localStorage.setItem('room-panels-intro:v1', '1');
  } catch {}
  return <ConsultationRoom id={consultationId} />;
}
