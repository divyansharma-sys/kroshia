export const COLORS = {
  // Dreamy Pastel Lilac / Peach / Obsidian reference palette
  bg: '#F4EEF6',
  surface: '#FFFFFF',
  surfaceWarm: '#F8F4F9',
  surfaceAlt: '#EFE8F2',

  // Primary obsidian dark pill (matches active tab, hero card, CTA buttons)
  obsidian: '#1C1A1E',
  obsidianSoft: '#2E2B31',

  // Cute pastel accents
  primary: '#1C1A1E',       // Main action buttons & active pills
  primaryDark: '#0F0E11',
  primarySoft: '#EDE2FA',   // Soft lilac pill tint
  lilac: '#9B6EE8',         // Tag / badge accent
  lilacSoft: '#EAE0FA',
  lime: '#C9DA82',          // Hero ring & highlight badge
  limeSoft: '#ECF3CF',
  peach: '#E59A6E',
  peachSoft: '#FCE8D8',
  rose: '#D9727B',
  roseSoft: '#FBE1E3',
  mint: '#58A37C',
  mintSoft: '#DFF2E8',

  // Legacy-friendly aliases used across screens
  secondary: '#6B997E',
  secondarySoft: '#E2F2E9',
  accent: '#C9DA82',
  accentSoft: '#ECF3CF',

  ink: '#1C1A1E',
  inkSoft: '#5A5360',
  muted: '#8E8696',
  border: 'rgba(28, 26, 30, 0.07)',
  danger: '#D45762',
  success: '#4D946E',
  white: '#FFFFFF',
};

export const SHADOWS = {
  soft: {
    shadowColor: '#5B3F72',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 22,
    elevation: 4,
  },
  card: {
    shadowColor: '#4A385C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  floating: {
    shadowColor: '#1C1A1E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 9,
  },
};

export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString('en-IN')}`;
};
