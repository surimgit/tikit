export type Theme = 'dark' | 'light' | 'otaku';

interface ThemeColors {
  bg: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  border: string;
  card: string;
  button: {
    primary: string;
    secondary: string;
  };
  accent: string;
}

export const themeColors: Record<Theme, ThemeColors> = {
  dark: {
    bg: {
      primary: 'bg-gray-900',
      secondary: 'bg-gray-800',
      tertiary: 'bg-gray-850',
    },
    text: {
      primary: 'text-white',
      secondary: 'text-gray-400',
      tertiary: 'text-gray-500',
    },
    border: 'border-gray-800',
    card: 'bg-gray-800',
    button: {
      primary: 'bg-blue-600 hover:bg-blue-700',
      secondary: 'bg-gray-800 hover:bg-gray-750',
    },
    accent: 'text-blue-400',
  },
  light: {
    bg: {
      primary: 'bg-white',
      secondary: 'bg-gray-50',
      tertiary: 'bg-gray-100',
    },
    text: {
      primary: 'text-gray-900',
      secondary: 'text-gray-600',
      tertiary: 'text-gray-500',
    },
    border: 'border-gray-200',
    card: 'bg-white',
    button: {
      primary: 'bg-blue-600 hover:bg-blue-700',
      secondary: 'bg-gray-100 hover:bg-gray-200',
    },
    accent: 'text-blue-600',
  },
  otaku: {
    bg: {
      primary: 'bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100',
      secondary: 'bg-gradient-to-r from-pink-50 to-purple-50',
      tertiary: 'bg-white/80 backdrop-blur-sm',
    },
    text: {
      primary: 'text-purple-900',
      secondary: 'text-purple-600',
      tertiary: 'text-purple-400',
    },
    border: 'border-purple-200',
    card: 'bg-white/90 backdrop-blur-sm',
    button: {
      primary: 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600',
      secondary: 'bg-purple-100 hover:bg-purple-200',
    },
    accent: 'text-pink-500',
  },
};

export function getThemeClasses(theme: Theme) {
  return themeColors[theme];
}
