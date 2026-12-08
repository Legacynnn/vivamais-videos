import type { ReactNode } from 'react';

const start = async () => ({ status: 'cancelled' });

export function useA3CloudSigning() {
  return { startA3Authorization: start };
}

export function useDoctorA3CloudSigning() {
  return { startA3Authorization: start };
}

export function A3CloudSigningProvider({ children }: { children: ReactNode }) {
  return children;
}
