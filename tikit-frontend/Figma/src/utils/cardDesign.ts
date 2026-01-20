import { CardCategory } from '../types/index';

export interface CardDesign {
  bg: string;
  accentColor: string;
  label: string;
  iconEmoji: string;
}

export const cardDesigns: Record<CardCategory, CardDesign> = {
  school: {
    bg: '#10B981',
    accentColor: '#059669',
    label: '학교',
    iconEmoji: '🎓',
  },
  work: {
    bg: '#3B82F6',
    accentColor: '#2563EB',
    label: '직장',
    iconEmoji: '💼',
  },
  club: {
    bg: '#F97316',
    accentColor: '#EA580C',
    label: '동아리',
    iconEmoji: '⚽',
  },
  game: {
    bg: '#A855F7',
    accentColor: '#9333EA',
    label: '게임',
    iconEmoji: '🎮',
  },
};

export const getCategoryDesign = (category: CardCategory): CardDesign => {
  return cardDesigns[category];
};
