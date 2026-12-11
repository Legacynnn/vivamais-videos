import { EMPTY_REPORT_FORM, type ReportForm } from '~/lib/whistleblowing/report';
import type { EvidenceFile } from '~/lib/whistleblowing/evidence';

import { fixture } from '@screens/fixture';

const noop = () => {};

function state() {
  const draft = (fixture().draft as { form?: Partial<ReportForm>; files?: EvidenceFile[] } | undefined) ?? {};
  return {
    channelId: null,
    form: { ...EMPTY_REPORT_FORM, ...draft.form },
    files: draft.files ?? [],
    start: noop,
    setField: noop,
    addFiles: noop,
    removeFile: noop,
    reset: noop,
  };
}

export const useReportDraftStore = Object.assign(<T>(selector: (value: ReturnType<typeof state>) => T) => selector(state()), {
  getState: state,
  setState: noop,
  subscribe: () => noop,
});
