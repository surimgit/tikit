export type CardDesignType = 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'red';

export interface CardDesign {
  id: CardDesignType;
  label: string;
  bg: string;
  emoji: string;
}

const allDesigns: CardDesign[] = [
  { id: 'blue', label: 'Blue', bg: '#3B82F6', emoji: '💧' },
  { id: 'purple', label: 'Purple', bg: '#8B5CF6', emoji: '🔮' },
  { id: 'green', label: 'Green', bg: '#22C55E', emoji: '🌿' },
  { id: 'orange', label: 'Orange', bg: '#F97316', emoji: '🍊' },
  { id: 'pink', label: 'Pink', bg: '#EC4899', emoji: '🌸' },
  { id: 'red', label: 'Red', bg: '#EF4444', emoji: '🔥' },
];

export function getAllCardDesigns(): CardDesign[] {
  return allDesigns;
}

export function getCardDesign(id: string | number | undefined): CardDesign {
  if (typeof id === 'number') {
      // 1-based index mapping to array
      const index = (id - 1) % allDesigns.length;
      return allDesigns[index >= 0 ? index : 0];
  }
  return allDesigns.find(d => d.id === id) || allDesigns[0];
}

// 카테고리별 디자인 정보 (명함 교환 완료 화면용)
export interface CategoryDesign {
  gradient: string[];
  icon: string; // Ionicons name
}

const categoryDesigns: Record<string, CategoryDesign> = {
  default: {
    gradient: ['#6366F1', '#8B5CF6', '#A855F7'],
    icon: 'briefcase-outline',
  },
  business: {
    gradient: ['#3B82F6', '#2563EB'],
    icon: 'briefcase-outline',
  },
  tech: {
    gradient: ['#8B5CF6', '#7C3AED'],
    icon: 'hardware-chip-outline',
  },
  creative: {
    gradient: ['#EC4899', '#DB2777'],
    icon: 'color-palette-outline',
  },
  marketing: {
    gradient: ['#F97316', '#EA580C'],
    icon: 'megaphone-outline',
  },
  education: {
    gradient: ['#22C55E', '#16A34A'],
    icon: 'school-outline',
  },
};

export function getCategoryDesign(designType?: string): CategoryDesign {
  return categoryDesigns[designType || 'default'] || categoryDesigns.default;
}
