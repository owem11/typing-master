export const themeOptions = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    value: {
      id: 'obsidian',
      label: 'Obsidian',
      isLight: false,
      bg: '#0d0e11',
      surface: 'rgba(255, 255, 255, 0.04)',
      surfaceStrong: 'rgba(255, 255, 255, 0.08)',
      border: 'rgba(255, 255, 255, 0.09)',
      borderStrong: 'rgba(255, 255, 255, 0.18)',
      main: '#e2e6ee',
      sub: '#4f5565',
      muted: '#848c9e',
      text: '#eef0f4',
      error: '#ff5c72',
      bgGlow: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(226, 230, 238, 0.07), transparent 70%)',
      tooltipBg: 'rgba(18, 20, 26, 0.94)',
      tooltipText: '#eef0f4',
      buttonText: '#0d0e11',
    },
  },
  {
    id: 'slate-glass',
    label: 'Slate Glass',
    value: {
      id: 'slate-glass',
      label: 'Slate Glass',
      isLight: false,
      bg: '#0b1118',
      surface: 'rgba(125, 211, 252, 0.05)',
      surfaceStrong: 'rgba(125, 211, 252, 0.11)',
      border: 'rgba(125, 211, 252, 0.14)',
      borderStrong: 'rgba(125, 211, 252, 0.28)',
      main: '#7dd3fc',
      sub: '#475970',
      muted: '#8298b2',
      text: '#e8f3fc',
      error: '#fb7185',
      bgGlow: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(125, 211, 252, 0.09), transparent 70%)',
      tooltipBg: 'rgba(14, 22, 32, 0.95)',
      tooltipText: '#e8f3fc',
      buttonText: '#081018',
    },
  },
  {
    id: 'porcelain',
    label: 'Porcelain',
    value: {
      id: 'porcelain',
      label: 'Porcelain',
      isLight: true,
      bg: '#f5f5f3',
      surface: 'rgba(24, 26, 31, 0.04)',
      surfaceStrong: 'rgba(24, 26, 31, 0.08)',
      border: 'rgba(24, 26, 31, 0.10)',
      borderStrong: 'rgba(24, 26, 31, 0.20)',
      main: '#181a1f',
      sub: '#9ba1ad',
      muted: '#5e6470',
      text: '#181a1f',
      error: '#d93850',
      bgGlow: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(24, 26, 31, 0.04), transparent 70%)',
      tooltipBg: 'rgba(255, 255, 255, 0.96)',
      tooltipText: '#181a1f',
      buttonText: '#f5f5f3',
    },
  },
  {
    id: 'phosphor-mono',
    label: 'Phosphor Mono',
    value: {
      id: 'phosphor-mono',
      label: 'Phosphor Mono',
      isLight: false,
      bg: '#0c110d',
      surface: 'rgba(163, 217, 165, 0.045)',
      surfaceStrong: 'rgba(163, 217, 165, 0.10)',
      border: 'rgba(163, 217, 165, 0.13)',
      borderStrong: 'rgba(163, 217, 165, 0.26)',
      main: '#b5cfa2',
      sub: '#3f5342',
      muted: '#749079',
      text: '#dce6d4',
      error: '#e08b5c',
      bgGlow: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(181, 207, 162, 0.06), transparent 70%)',
      tooltipBg: 'rgba(16, 22, 17, 0.95)',
      tooltipText: '#dce6d4',
      buttonText: '#0c110d',
    },
  },
  {
    id: 'warm-paper',
    label: 'Warm Paper',
    value: {
      id: 'warm-paper',
      label: 'Warm Paper',
      isLight: true,
      bg: '#f2ece1',
      surface: 'rgba(43, 36, 28, 0.045)',
      surfaceStrong: 'rgba(43, 36, 28, 0.09)',
      border: 'rgba(43, 36, 28, 0.11)',
      borderStrong: 'rgba(43, 36, 28, 0.22)',
      main: '#2b241c',
      sub: '#a19587',
      muted: '#695d4f',
      text: '#2b241c',
      error: '#c24d3b',
      bgGlow: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(194, 77, 59, 0.045), transparent 70%)',
      tooltipBg: 'rgba(250, 246, 238, 0.96)',
      tooltipText: '#2b241c',
      buttonText: '#f2ece1',
    },
  },
];

const hslToHex = (h, s, l) => {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c; g = x;
  } else if (h < 120) {
    r = x; g = c;
  } else if (h < 180) {
    g = c; b = x;
  } else if (h < 240) {
    g = x; b = c;
  } else if (h < 300) {
    r = x; b = c;
  } else {
    r = c; b = x;
  }

  const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

export const generateRandomTheme = () => {
  const hue = Math.floor(Math.random() * 360);
  const isLight = Math.random() < 0.35;

  if (isLight) {
    const bg = hslToHex(hue, 18, 95);
    const text = hslToHex((hue + 10) % 360, 16, 14);
    const main = hslToHex((hue + 160) % 360, 42, 34);
    return {
      id: 'random',
      label: 'Random',
      isLight: true,
      bg,
      surface: 'rgba(20, 22, 28, 0.045)',
      surfaceStrong: 'rgba(20, 22, 28, 0.09)',
      border: 'rgba(20, 22, 28, 0.11)',
      borderStrong: 'rgba(20, 22, 28, 0.22)',
      main,
      sub: hslToHex(hue, 10, 62),
      muted: hslToHex(hue, 12, 42),
      text,
      error: '#c93a4d',
      bgGlow: `radial-gradient(ellipse 80% 50% at 50% -10%, ${main}18, transparent 70%)`,
      tooltipBg: 'rgba(255, 255, 255, 0.96)',
      tooltipText: text,
      buttonText: '#ffffff',
    };
  }

  const bg = hslToHex(hue, 22, 7);
  const text = hslToHex(hue, 16, 92);
  const main = hslToHex((hue + 35) % 360, 68, 72);
  return {
    id: 'random',
    label: 'Random',
    isLight: false,
    bg,
    surface: 'rgba(255, 255, 255, 0.045)',
    surfaceStrong: 'rgba(255, 255, 255, 0.09)',
    border: 'rgba(255, 255, 255, 0.10)',
    borderStrong: 'rgba(255, 255, 255, 0.20)',
    main,
    sub: hslToHex(hue, 12, 36),
    muted: hslToHex(hue, 14, 58),
    text,
    error: '#ff6478',
    bgGlow: `radial-gradient(ellipse 80% 50% at 50% -10%, ${main}1f, transparent 70%)`,
    tooltipBg: 'rgba(18, 20, 26, 0.95)',
    tooltipText: text,
    buttonText: bg,
  };
};
