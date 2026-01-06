type ColorSchemeKeys = 'light' | 'dark';

const Colors: Record<ColorSchemeKeys, { background: string; text: string; tint: string }> = {
  light: {
    background: '#ffffff',
    text: '#000000',
    tint: '#007AFF', // adjust as you like
  },
  dark: {
    background: '#000000',
    text: '#ffffff',
    tint: '#0A84FF',
  },
};

export default Colors;
