const state: Record<string, any> = { isActive: false, endCall: () => {}, reset: () => {} };

export const useVideoCallStore = Object.assign(<T>(selector: (value: Record<string, any>) => T) => selector(state), {
  getState: () => state,
  setState: () => {},
  subscribe: () => () => {},
});

export const createVideoCallStore = () => useVideoCallStore;
export type VideoCallViewMode = 'hidden' | 'pip' | 'fullscreen';
export type CallBandSize = 'full' | 'compact';
export type CallDock = Record<string, unknown>;
export type VideoCallStoreDeps = Record<string, unknown>;
