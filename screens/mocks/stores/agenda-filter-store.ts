import { DEFAULT_AGENDA_FILTERS } from '~/lib/scheduling/agenda-filters';

const state = {
  filters: DEFAULT_AGENDA_FILTERS,
  options: { specialties: [] as string[], benefits: [] as string[] },
  setFilter: () => {},
  reset: () => {},
  setOptions: () => {},
};

export const useAgendaFilterStore = Object.assign(<T>(selector: (value: typeof state) => T) => selector(state), {
  getState: () => state,
  setState: () => {},
  subscribe: () => () => {},
});
