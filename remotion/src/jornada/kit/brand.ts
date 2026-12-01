export const C = {
  ground: '#7230E2',
  groundDeep: '#5A1CC2',
  groundLight: '#8B45F3',
  violet50: '#f5f0fe',
  violet100: '#ebe1fd',
  violet200: '#d6c3fb',
  violet300: '#bc9cf7',
  violet500: '#7e3bed',
  violet600: '#6a24db',
  violet700: '#5a1bb8',
  violet800: '#451391',
  iris400: '#9681EB',
  azure300: '#92BFF7',
  ink900: '#17151e',
  desk: '#ecebef',
  red: '#e5484d',
  redSoft: '#fdecec',
};

export const GROUND = 'linear-gradient(135deg, #5A1CC2 0%, #7230E2 55%, #8B45F3 100%)';

export const FONT = {
  display: "'Space Grotesk Variable', 'Space Grotesk', sans-serif",
  body: "'DM Sans Variable', 'DM Sans', sans-serif",
};

export const ACCENT_GRADIENT = 'linear-gradient(90deg, #c9adff 0%, #a796f5 45%, #92bff7 100%)';

export const ACCENT_TEXT = {
  backgroundImage: ACCENT_GRADIENT,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  color: 'transparent',
} as const;
