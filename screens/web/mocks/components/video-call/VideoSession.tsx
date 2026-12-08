import type { ReactNode } from 'react';

import { fixture } from '@screens/fixture';

export type SessionStatus = 'idle' | 'preparing' | 'connecting' | 'connected' | 'reconnecting' | 'failed' | 'ended';

const noop = () => {};

const view = (src: string) => <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: 'center 46%' }} />;

export function useVideoSession() {
  const { remotePhoto, localPhoto } = fixture() as { remotePhoto?: string; localPhoto?: string };
  return {
    status: 'connected' as SessionStatus,
    client: null,
    call: null,
    isRemotePresent: true,
    demo: {
      remoteView: remotePhoto ? view(remotePhoto) : null,
      localView: localPhoto ? view(localPhoto) : null,
      isRemotePresent: true,
      isRemoteSharing: false,
      isRemoteSpeaking: false,
      isSelfSpeaking: false,
      isMicOn: true,
      isCameraOn: true,
      isSharing: false,
      isAudioBlocked: false,
      toggleMic: noop,
      toggleCamera: noop,
      toggleShare: noop,
      resumeAudio: noop,
    },
    media: { state: 'granted', verdict: 'ready', browser: 'chrome', isRequesting: false, request: noop, recheck: noop },
    join: noop,
    retry: noop,
    leave: noop,
  };
}

export function VideoSessionProvider({ children }: { children: ReactNode }) {
  return children;
}
