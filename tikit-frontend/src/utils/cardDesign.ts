export interface CategoryDesign {
  id: string;
  bg: string;
  gradient: string[];
  icon: string;
}

const categoryDesigns: Record<string, CategoryDesign> = {
  game: {
    id: 'game',
    bg: '#7C3AED',
    gradient: ['#7C3AED', '#7E22CE', '#86198F'],
    icon: 'game-controller-outline',
  },
  school: {
    id: 'school',
    bg: '#10B981',
    gradient: ['#10B981', '#0D9488', '#0E7490'],
    icon: 'school-outline',
  },
  work: {
    id: 'work',
    bg: '#2563EB',
    gradient: ['#2563EB', '#4338CA', '#6B21A8'],
    icon: 'briefcase-outline',
  },
  club: {
    id: 'club',
    bg: '#F97316',
    gradient: ['#F97316', '#DB2777', '#BE123C'],
    icon: 'people-outline',
  },
  access: {
    id: 'access',
    bg: '#2F343F',
    gradient: ['#2F343F', '#1F232B', '#15171D'],
    icon: 'shield-checkmark-outline',
  },
  default: {
    id: 'default',
    bg: '#6366F1',
    gradient: ['#6366F1', '#8B5CF6', '#A855F7'],
    icon: 'briefcase-outline',
  },
  business: {
    id: 'business',
    bg: '#3B82F6',
    gradient: ['#3B82F6', '#2563EB'],
    icon: 'briefcase-outline',
  },
  tech: {
    id: 'tech',
    bg: '#8B5CF6',
    gradient: ['#8B5CF6', '#7C3AED'],
    icon: 'hardware-chip-outline',
  },
  creative: {
    id: 'creative',
    bg: '#EC4899',
    gradient: ['#EC4899', '#DB2777'],
    icon: 'color-palette-outline',
  },
  marketing: {
    id: 'marketing',
    bg: '#F97316',
    gradient: ['#F97316', '#EA580C'],
    icon: 'megaphone-outline',
  },
  education: {
    id: 'education',
    bg: '#22C55E',
    gradient: ['#22C55E', '#16A34A'],
    icon: 'school-outline',
  },
};

const cardDesignOrder = ['game', 'school', 'work', 'club'] as const;

export function getAllCardDesigns(): CategoryDesign[] {
  return cardDesignOrder.map((key) => categoryDesigns[key]);
}

export function getCardDesign(id?: string | number | null): CategoryDesign {
  const normalized = typeof id === 'string' ? id.toLowerCase() : '';
  const numericId = Number(id);

  if (
    normalized === 'access' ||
    normalized === 'pass' ||
    normalized === 'general' ||
    normalized === '5' ||
    numericId === 5
  ) {
    return categoryDesigns.access;
  }

  if (!Number.isNaN(numericId) && numericId > 0) {
    const index = (numericId - 1) % cardDesignOrder.length;
    return categoryDesigns[cardDesignOrder[index >= 0 ? index : 0]];
  }

  if (normalized && categoryDesigns[normalized]) {
    return categoryDesigns[normalized];
  }

  return categoryDesigns.game;
}

export function getCategoryDesign(designType?: string): CategoryDesign {
  const normalized = designType?.toLowerCase();
  if (normalized && categoryDesigns[normalized]) {
    return categoryDesigns[normalized];
  }
  return categoryDesigns.default;
}
