import { createDarkTheme, createLightTheme, type BrandVariants, type Theme } from '@fluentui/react-components';

/** Indigo / violet brand ramp (10 = darkest, 160 = lightest). */
const brand: BrandVariants = {
  10: '#05041A',
  20: '#15133A',
  30: '#1E1C5E',
  40: '#26257C',
  50: '#2F2F98',
  60: '#3839B3',
  70: '#4144C9',
  80: '#4B4FDA',
  90: '#5A5FE3',
  100: '#6B70EA',
  110: '#7D81EF',
  120: '#9094F4',
  130: '#A3A7F7',
  140: '#B7BAFA',
  150: '#CBCDFC',
  160: '#DFE0FE',
};

export const lightTheme: Theme = {
  ...createLightTheme(brand),
};

export const darkTheme: Theme = {
  ...createDarkTheme(brand),
  // Lighter brand foregrounds so links and accents stay readable on dark surfaces.
  colorBrandForeground1: brand[120],
  colorBrandForeground2: brand[130],
  colorBrandForegroundLink: brand[130],
  colorBrandForegroundLinkHover: brand[140],
  colorBrandForegroundLinkPressed: brand[120],
};

/** Decorative gradients that sit outside the Fluent token system (sidebar, banner). */
export const gradients = {
  sidebarLight: 'linear-gradient(180deg, #2B2A8C 0%, #4B2E9E 55%, #6A2FA0 100%)',
  sidebarDark: 'linear-gradient(180deg, #12122E 0%, #1B1640 55%, #26164A 100%)',
  banner: 'linear-gradient(115deg, #4B4FDA 0%, #7B3FE4 55%, #D9468F 100%)',
  logo: 'linear-gradient(135deg, #FFB547 0%, #FF6B8B 100%)',
};
