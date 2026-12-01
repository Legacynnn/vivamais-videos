import { fixture } from '@screens/fixture';

const idle = async () => ({});
const noop = () => {};

const initial = {
  connectionStatus: 'connected',
  error: null,
  shiftActive: false,
  shiftStartedAt: null,
  shiftExpiresAt: null,
  presenceDeadline: null,
  queue: [],
  hasQueueSnapshot: true,
  activeConsultation: null,
  consultationStatus: 'idle',
  consultationsFinished: 0,
};

function state() {
  const data = { ...initial, ...((fixture().shift as Record<string, unknown> | undefined) ?? {}) };
  return { ...data, connect: idle, reconnect: idle, disconnect: noop, clearError: noop, startShift: idle, endShift: idle, confirmPresence: idle, assignDoctor: idle, unassignDoctor: idle, startConsultation: idle, endConsultation: idle, setActiveConsultation: noop, reset: noop } as Record<string, any>;
}

export const usePlantaoShiftStore = Object.assign(<T>(selector: (value: Record<string, any>) => T) => selector(state()), {
  getState: state,
  setState: noop,
  subscribe: () => noop,
});
