import { fixture } from '@screens/fixture';

type Http = { match: string; data: unknown }[];

const respond = async (url: string) => {
  const hit = ((fixture().http as Http | undefined) ?? []).find((entry) => url.includes(entry.match));
  return { data: hit?.data ?? {} };
};
const done = async () => ({ data: {} });

export const api = { get: respond, post: done, put: done, patch: done, delete: done, request: done };
export const getCompanySubscriptionQuote = async () => ({});

export const stub = (name: string) => async (..._args: unknown[]) => {
  const hit = ((fixture().http as Http | undefined) ?? []).find((entry) => entry.match === name);
  return hit?.data ?? {};
};
