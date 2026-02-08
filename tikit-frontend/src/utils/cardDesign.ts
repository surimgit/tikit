export type CardDesignType = 'school' | 'work' | 'club' | 'game' | 'access';

export interface CardDesign {
  id: CardDesignType;
  bg: string;
  gradient?: string[];
  emoji: string;
}

const allDesigns: CardDesign[] = [
  { 
    id: 'game', 
    bg: '#7C3AED', 
    gradient: ['#7C3AED', '#7E22CE', '#86198F'],
    emoji: '🎮' 
  },
  { 
    id: 'school', 
    bg: '#10B981', 
    gradient: ['#10B981', '#0D9488', '#0E7490'], 
    emoji: '🎓' 
  },
  { 
    id: 'work', 
    bg: '#2563EB', 
    gradient: ['#2563EB', '#4338CA', '#6B21A8'],
    emoji: '💼' 
  },
  { 
    id: 'club', 
    bg: '#F97316', 
    gradient: ['#F97316', '#DB2777', '#BE123C'],
    emoji: '👥' 
  },
];

const accessPassDesign: CardDesign = {
  id: 'access',
  bg: '#2F343F',
  gradient: ['#2F343F', '#1F232B', '#15171D'],
  emoji: '🛡️',
};

export function getAllCardDesigns(): CardDesign[] {
  return allDesigns;
}

export function getCardDesign(id: string | number | undefined): CardDesign {
  const normalized = typeof id === 'string' ? id.toLowerCase() : undefined;
  const numericId = Number(id);

  if (normalized === 'access' || normalized === 'pass') {
    return accessPassDesign;
  }

  if (!isNaN(numericId) && numericId > 0) {
    if (numericId === 5) {
      return accessPassDesign;
    }

    const index = (numericId - 1) % allDesigns.length;
    return allDesigns[index >= 0 ? index : 0];
  }

  if (typeof id === 'string') {
    const match = allDesigns.find(d => d.id === id || d.id === normalized);
    if (match) {
      return match;
    }
  }

  return allDesigns[0];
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
