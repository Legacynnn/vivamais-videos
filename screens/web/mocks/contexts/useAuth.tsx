import type { ReactNode } from 'react';

import { fixture } from '@screens/fixture';

const idle = async () => {};

export function useAuth() {
  const { user = null } = fixture();
  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading: false,
    userLoading: false,
    userError: null,
    errorSignIn: null,
    availableProfiles: [],
    activeProfile: null,
    startSession: idle,
    handleSignIn: idle,
    handleSocialSignIn: idle,
    handleSignOut: () => {},
    handleClearErrorSignIn: () => {},
    switchProfile: () => {},
    resetActiveProfile: () => {},
    refetchUser: () => {},
  };
}

export const AuthContextProvider = ({ children }: { children: ReactNode }) => children;
