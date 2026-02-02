import { CategoryDesign } from '@/types';
// 🟢 수정됨: 에러 나는 라이브러리 대신 Expo 기본 아이콘 사용
import { Feather, Ionicons } from '@expo/vector-icons'; 
import React from 'react';

// 카테고리별 디자인 테마 정의
export const CARD_DESIGNS: Record<string, CategoryDesign> = {
  work: {
    id: 'work',
    label: '회사',
    bg: '#4F46E5', // Indigo-600
    gradient: ['#4F46E5', '#4338CA', '#312E81'],
    // 아이콘을 컴포넌트 함수로 변환
    icon: (props: any) => <Feather name="briefcase" {...props} />, 
    textColor: '#FFFFFF',
  },
  school: {
    id: 'school',
    label: '학교',
    bg: '#EA580C', // Orange-600
    gradient: ['#EA580C', '#C2410C', '#9A3412'],
    icon: (props: any) => <Ionicons name="school-outline" {...props} />,
    textColor: '#FFFFFF',
  },
  club: {
    id: 'club',
    label: '동아리',
    bg: '#059669', // Emerald-600
    gradient: ['#059669', '#047857', '#064E3B'],
    icon: (props: any) => <Feather name="users" {...props} />,
    textColor: '#FFFFFF',
  },
  game: {
    id: 'game',
    label: '게임',
    bg: '#7C3AED', // Violet-600
    gradient: ['#7C3AED', '#6D28D9', '#4C1D95'],
    icon: (props: any) => <Ionicons name="game-controller-outline" {...props} />,
    textColor: '#FFFFFF',
  },
  default: {
    id: 'default',
    label: '기타',
    bg: '#6B7280', // Gray-500
    gradient: ['#6B7280', '#4B5563', '#1F2937'],
    icon: (props: any) => <Feather name="star" {...props} />,
    textColor: '#FFFFFF',
  }
};

// 안전하게 디자인을 가져오는 함수
export function getCategoryDesign(type?: string): CategoryDesign {
  // type이 없거나 이상한 값이면 'work' 또는 'default'를 반환
  return CARD_DESIGNS[type || 'work'] || CARD_DESIGNS['default'];
}