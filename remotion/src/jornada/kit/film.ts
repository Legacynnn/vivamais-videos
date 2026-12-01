import { createContext, useContext } from 'react';
import { useCurrentFrame } from 'remotion';

// Scenes live inside TransitionSeries sequences; this keeps their numbers in absolute film frames.
export const FilmOffset = createContext(0);

export function useFilmFrame() {
  return useCurrentFrame() + useContext(FilmOffset);
}
