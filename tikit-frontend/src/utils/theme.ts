export type Theme = 'dark';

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
  }
};

export function getThemeClasses(theme: Theme) {
  return themeColors[theme];
}
