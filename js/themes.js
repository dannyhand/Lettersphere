// The six color schemes. Add a theme by adding an entry here — Options builds
// its picker from this list.
export const THEMES = [
  // ---- light ----
  {
    id: 'daylight',
    name: 'Daylight',
    mode: 'light',
    vars: {
      bg: '#f4f6fb',
      surface: '#ffffff',
      'surface-2': '#e6ebf4',
      text: '#1c2333',
      muted: '#6b7489',
      accent: '#3d6df2',
      'accent-text': '#ffffff',
      'accent-2': '#ffb020',
      'cell-empty': '#dde4f0',
      'cell-filled': '#3d6df2',
      'cell-text': '#ffffff',
      'wheel-bg': '#ffffff',
      'wheel-letter': '#1c2333',
      'shadow-color': '28, 35, 51',
    },
  },
  {
    id: 'mint',
    name: 'Mint',
    mode: 'light',
    vars: {
      bg: '#eef7f3',
      surface: '#ffffff',
      'surface-2': '#dcefe6',
      text: '#15302a',
      muted: '#5f7a72',
      accent: '#10a37f',
      'accent-text': '#ffffff',
      'accent-2': '#ffc94d',
      'cell-empty': '#d3e9df',
      'cell-filled': '#10a37f',
      'cell-text': '#ffffff',
      'wheel-bg': '#ffffff',
      'wheel-letter': '#15302a',
      'shadow-color': '21, 48, 42',
    },
  },
  {
    id: 'coral',
    name: 'Coral',
    mode: 'light',
    vars: {
      bg: '#fdf3ee',
      surface: '#ffffff',
      'surface-2': '#f6e1d7',
      text: '#3a1f17',
      muted: '#8a6a5f',
      accent: '#ef5d4f',
      'accent-text': '#ffffff',
      'accent-2': '#2fb5a8',
      'cell-empty': '#f3ddd2',
      'cell-filled': '#ef5d4f',
      'cell-text': '#ffffff',
      'wheel-bg': '#ffffff',
      'wheel-letter': '#3a1f17',
      'shadow-color': '58, 31, 23',
    },
  },
  // ---- dark ----
  {
    id: 'midnight',
    name: 'Midnight',
    mode: 'dark',
    vars: {
      bg: '#0f1626',
      surface: '#1a2338',
      'surface-2': '#27324c',
      text: '#eef2fb',
      muted: '#8f9ab3',
      accent: '#5d8bff',
      'accent-text': '#ffffff',
      'accent-2': '#ffc145',
      'cell-empty': '#243049',
      'cell-filled': '#5d8bff',
      'cell-text': '#ffffff',
      'wheel-bg': '#1a2338',
      'wheel-letter': '#eef2fb',
      'shadow-color': '0, 0, 0',
    },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    mode: 'dark',
    vars: {
      bg: '#161618',
      surface: '#232326',
      'surface-2': '#323236',
      text: '#f2f2f0',
      muted: '#9a9a96',
      accent: '#f5b13d',
      'accent-text': '#1b1b1b',
      'accent-2': '#4fc3a1',
      'cell-empty': '#2d2d31',
      'cell-filled': '#f5b13d',
      'cell-text': '#1b1b1b',
      'wheel-bg': '#232326',
      'wheel-letter': '#f2f2f0',
      'shadow-color': '0, 0, 0',
    },
  },
  {
    id: 'plum',
    name: 'Plum',
    mode: 'dark',
    vars: {
      bg: '#1b1324',
      surface: '#271c34',
      'surface-2': '#362849',
      text: '#f4eefb',
      muted: '#a596b8',
      accent: '#c27dff',
      'accent-text': '#1b1324',
      'accent-2': '#ff8fab',
      'cell-empty': '#33264a',
      'cell-filled': '#c27dff',
      'cell-text': '#1b1324',
      'wheel-bg': '#271c34',
      'wheel-letter': '#f4eefb',
      'shadow-color': '0, 0, 0',
    },
  },
];

export function getTheme(id) {
  return THEMES.find((t) => t.id === id) || THEMES[0];
}

export function applyTheme(id) {
  const theme = getTheme(id);
  const root = document.documentElement;
  for (const [k, v] of Object.entries(theme.vars)) root.style.setProperty('--' + k, v);
  root.style.colorScheme = theme.mode;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.vars.bg);
  return theme;
}
