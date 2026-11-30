// GMJ design tokens. Single source: CSS custom properties are generated from this file
// (see src/design/css.ts) and the /design page reads it to show swatches and contrast.
//
// Concept: first light rising over Lagos. The palette is graded like a real pre-dawn sky,
// night indigo at the top, through dusk violet and ember, to gold at the horizon.
// Night tones start from the navy of the ministry's current logo (#020824).
// Seal red is the logo's own red (#D9171C) and is the only action colour.

export const sky = {
  night950: '#030820',
  night900: '#08102C',
  night800: '#101A40',
  night700: '#1A2659',
  indigo600: '#2A3274',
  dusk500: '#5B3474',
  mauve400: '#8B3F6B',
  ember600: '#B4472A',
  ember500: '#E2703A',
  ember400: '#F08F4E',
  gold400: '#F2B45C',
  gold300: '#F7CF86',
  gold200: '#FBE6BD',
  dawn100: '#FFF5E3',
} as const;

export const seal = {
  red: '#D9171C',
  redDeep: '#B01217',
  redOnNight: '#FF6B6F', // red for text or focus on night surfaces, where #C8102E is too dark
} as const;

// Seal colours, used only inside the seal badge. Not for the interface.
export const sealArt = {
  cyan: '#6FC3DC',
  royal: '#2F40BB',
  red: '#D9171C',
  navy: '#020824',
} as const;

// Day surfaces take the seal's white band, not cream: warm cream with a serif and a clay
// accent is the most common generated look, and it is not theirs.
export const neutral = {
  paper: '#FFFFFF',
  paper2: '#F1F3F8',
  line: '#DDE2EC',
  stone: '#59617A',
  ink: '#0E1530',
  mist: '#A7B0CF', // muted text on night
  lineNight: '#1F2B57',
  white: '#FFFFFF',
} as const;

// Semantic roles. Sections are either "night" (heroes, live, vigil) or "day" (reading, giving, forms).
export const role = {
  night: {
    surface: sky.night900,
    surfaceRaised: sky.night800,
    text: sky.dawn100,
    textMuted: neutral.mist,
    heading: sky.gold200,
    highlight: sky.gold300,
    line: neutral.lineNight,
    focus: sky.gold300,
  },
  day: {
    surface: neutral.paper,
    surfaceRaised: neutral.white,
    surfaceSunk: neutral.paper2,
    text: neutral.ink,
    textMuted: neutral.stone,
    heading: neutral.ink,
    highlight: sky.indigo600,
    line: neutral.line,
    focus: seal.red,
  },
  action: {
    fill: seal.red,
    fillHover: seal.redDeep,
    text: neutral.white,
  },
} as const;

// The sky gradient used behind heroes. Stops follow the ramp above.
export const skyGradient = [
  [0, sky.night950],
  [0.38, sky.night700],
  [0.6, sky.dusk500],
  [0.78, sky.mauve400],
  [0.9, sky.ember500],
  [1, sky.gold300],
] as const;

export const font = {
  display: "'Fraunces Variable', 'Fraunces', Georgia, 'Times New Roman', serif",
  body: "'Instrument Sans Variable', 'Instrument Sans', system-ui, -apple-system, 'Segoe UI', sans-serif",
} as const;

// Fluid type scale, 360px to 1440px viewport. [name, min px, max px, line-height]
export const typeScale = [
  ['display', 46, 112, 0.98],
  ['h1', 32, 64, 1.04],
  ['h2', 30, 44, 1.08],
  ['h3', 23, 30, 1.15],
  ['h4', 19, 22, 1.25],
  ['lead', 18, 21, 1.5],
  ['body', 16, 17, 1.6],
  ['small', 14, 15, 1.5],
  ['caption', 13, 13, 1.45],
] as const;

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48, 8: 64, 9: 96, 10: 128 } as const;

export const radius = { sm: 4, md: 8, lg: 16, pill: 999 } as const;

// Motion: slow, reverent, light-like. Transform and opacity only.
export const motion = {
  easeLight: 'cubic-bezier(0.22, 0.61, 0.36, 1)', // light easing in
  easeBreath: 'cubic-bezier(0.45, 0, 0.55, 1)', // ambient loops
  fast: '200ms',
  base: '400ms',
  slow: '900ms',
  dawn: '2400ms', // scene changes, mountain draw-in
} as const;

export const layout = { content: 1240, prose: 680, gutterMin: 16 } as const;
