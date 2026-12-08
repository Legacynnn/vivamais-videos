export function useOnCallSocket() {
  return { send: async () => ({}), isConnected: true, status: 'open' };
}
