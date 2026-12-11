const { withFallback } = require("./stub.cjs");
const noop = () => {};
const Passthrough = ({ children }) => children ?? null;

const idle = { data: undefined, error: null, isLoading: false, isPending: false, isFetching: false, isError: false, isSuccess: true, isRefetching: false, isFetched: true, status: "success", fetchStatus: "idle", refetch: async () => ({}), fetchNextPage: noop, hasNextPage: false, isFetchingNextPage: false };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function answer(options = {}) {
  const fixture = globalThis.__vmsFixture ?? {};
  const key = options.queryKey ?? [];
  const hit = (fixture.queries ?? []).find((entry) => same(key.slice(0, entry.key.length), entry.key));
  (globalThis.__vmsQueryLog ??= new Map()).set(JSON.stringify(key), Boolean(hit));
  if (!hit) return fixture.loading ? { ...idle, isLoading: true, isPending: true, isSuccess: false, status: "pending" } : idle;
  return { ...idle, data: options.select ? options.select(hit.data) : hit.data };
}

function answerInfinite(options) {
  const result = answer({ ...options, select: undefined });
  const data = result.data === undefined ? { pages: [], pageParams: [] } : result.data.pages ? result.data : { pages: [result.data], pageParams: [undefined] };
  return { ...result, data: options?.select ? options.select(data) : data };
}

const mutation = { mutate: noop, mutateAsync: () => (globalThis.__vmsFixture?.hang ? new Promise(() => {}) : Promise.resolve({})), reset: noop, isPending: false, isError: false, isSuccess: false, isIdle: true, status: "idle", data: undefined, error: null, variables: undefined };
const client = { invalidateQueries: async () => {}, setQueryData: noop, getQueryData: () => undefined, prefetchQuery: async () => {}, cancelQueries: async () => {}, removeQueries: noop, refetchQueries: async () => {}, resetQueries: async () => {}, clear: noop };

const query = withFallback({
  useQuery: answer,
  useSuspenseQuery: answer,
  useInfiniteQuery: answerInfinite,
  useQueries: ({ queries = [] } = {}) => queries.map(answer),
  useMutation: () => mutation,
  useQueryClient: () => client,
  useIsFetching: () => 0,
  useIsMutating: () => 0,
  QueryClient: class {
    constructor() {
      Object.assign(this, client);
    }
  },
  QueryClientProvider: Passthrough,
  keepPreviousData: (previous) => previous,
  queryOptions: (options) => options,
  skipToken: Symbol("skipToken"),
});

module.exports = { query, answer, client };
