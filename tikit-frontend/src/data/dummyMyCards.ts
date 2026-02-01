import { BusinessCard } from '@/types';

// 더미 내 명함 데이터
// 피그마에서 변환한 데이터를 여기에 붙여넣거나 아래 샘플 수정
export const dummyMyCards: Partial<BusinessCard>[] = [
  {
    id: '1',
    name: '홍길동',
    position: 'Frontend Developer',
    company: 'SSAFY',
    category: 'work',
    designType: 'blue',
    isMainCard: true,
    email: 'hong@ssafy.com',
    phone: '010-1234-5678',
  },
  {
    id: '2',
    name: '홍길동',
    position: 'Backend Developer',
    company: 'Tech Company',
    category: 'work',
    designType: 'green',
    email: 'hong.backend@company.com',
    phone: '010-2345-6789',
  },
  {
    id: '3',
    name: '홍길동',
    position: 'Full Stack Developer',
    company: 'Startup Inc',
    category: 'work',
    designType: 'red',
    email: 'hong.fullstack@startup.com',
    phone: '010-3456-7890',
  },
  {
    id: '4',
    name: '홍길동',
    position: 'Senior Developer',
    company: 'Big Tech',
    category: 'work',
    designType: 'brown',
    email: 'hong.senior@bigtech.com',
    phone: '010-4567-8901',
  },
];
