import { DoctorShiftScreen } from '~/components/plantao/DoctorShiftScreen';

import { doctorQueries, doctorUser, shiftLive, shiftQueue } from '@screens/fixtures/doctor';

export const meta = { title: 'Plantão do médico', route: '(doctor)/plantao/index', audience: 'medico' };

const base = { role: 'doctor', user: doctorUser, queries: doctorQueries };

export const states = {
  lobby: base,
  queue: { ...base, shift: shiftLive },
  'in-progress': {
    ...base,
    shift: {
      ...shiftLive,
      queue: shiftQueue.slice(1),
      consultationStatus: 'assigned',
      activeConsultation: { id: 'cons-live', patientId: 'client-q-1', patientName: 'Helena Souza', streamCallId: 'call-1', consultationChannel: 'online_room' },
    },
  },
  empty: { ...base, shift: { ...shiftLive, queue: [], consultationsFinished: 0, shiftStartedAt: new Date(Date.now() - 4 * 60000).toISOString() } },
};

export default DoctorShiftScreen;
