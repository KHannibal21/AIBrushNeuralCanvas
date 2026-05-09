// constants/theme.ts
import { Platform } from 'react-native';

// ---------- AI Brush Brand Colors ----------
// Primary: Deep Indigo (нейросети, интеллект)
// Accent: Neon Violet (креатив, генерация)
const brandLight = {
  primary: '#4A3A8A',      // тёмно-фиолетовый
  primaryMuted: '#6B5B9A',
  accent: '#9C6ADE',       // яркий фиолетовый
  accentSoft: '#D4BFFF',
  background: '#F9F7FF',   // почти белый с лёгким фиолетовым оттенком
  surface: '#FFFFFF',
  text: '#1E1B2E',
  textSecondary: '#5B5575',
  border: '#E2DCF0',
  success: '#2E7D67',
  error: '#C73E4B',
};

const brandDark = {
  primary: '#7B6BC0',
  primaryMuted: '#9A8CD4',
  accent: '#B88AF0',
  accentSoft: '#3F2E63',
  background: '#12101C',
  surface: '#1E1B2E',
  text: '#F0EDFA',
  textSecondary: '#B2ABC9',
  border: '#2D2844',
  success: '#4A9E89',
  error: '#E06C76',
};

export const Colors = {
  light: {
    ...brandLight,
    // стандартные Expo-цвета (оставлены для совместимости)
    tint: brandLight.accent,
    icon: brandLight.textSecondary,
    tabIconDefault: brandLight.textSecondary,
    tabIconSelected: brandLight.accent,
  },
  dark: {
    ...brandDark,
    tint: brandDark.accent,
    icon: brandDark.textSecondary,
    tabIconDefault: brandDark.textSecondary,
    tabIconSelected: brandDark.accent,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

// Тип для удобства использования в стилях
export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof Colors.light;