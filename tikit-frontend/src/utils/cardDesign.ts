// Card design system with multiple selectable themes
export type CardDesignType = 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'red';

export interface CardDesign {
  id: CardDesignType;
  bg: string;
  accentColor: string;
  label: string;
  emoji: string;
}

export const cardDesigns: Record<CardDesignType, CardDesign> = {
  blue: {
    id: 'blue',
    bg: '#3B82F6',
    accentColor: '#2563EB',
    label: '블루',
    emoji: '🔵',
  },
  purple: {
    id: 'purple',
    bg: '#8B5CF6',
    accentColor: '#7C3AED',
    label: '퍼플',
    emoji: '🟣',
  },
  green: {
    id: 'green',
    bg: '#10B981',
    accentColor: '#059669',
    label: '그린',
    emoji: '🟢',
  },
  orange: {
    id: 'orange',
    bg: '#F97316',
    accentColor: '#EA580C',
    label: '오렌지',
    emoji: '🟠',
  },
  pink: {
    id: 'pink',
    bg: '#EC4899',
    accentColor: '#DB2777',
    label: '핑크',
    emoji: '🌸',
  },
  red: {
    id: 'red',
    bg: '#EF4444',
    accentColor: '#DC2626',
    label: '레드',
    emoji: '🔴',
  },
};

export const getCardDesign = (designId: CardDesignType = 'blue'): CardDesign => {
  return cardDesigns[designId] || cardDesigns.blue;
};

export const getAllCardDesigns = (): CardDesign[] => {
  return Object.values(cardDesigns);
};

