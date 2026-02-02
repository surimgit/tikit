import { WalletCardSummary } from '@/types/wallet';

export const mockCards: WalletCardSummary[] = [
  {
    id: 1,
    name: '김민수',
    company: 'TechCorp Korea',
    position: 'CTO',
    email: 'minsu.kim@techcorp.kr',
    phone: '010-1234-5678',
    address: '서울시 강남구 테헤란로 123',
    designType: 'blue',
    exchangedAt: new Date('2026-01-10T14:30:00'),
    location: {
      lat: 37.5665,
      lng: 126.9780,
      address: '시청역 카페'
    },
    notes: '다음 주 AI 프로젝트 미팅 예정',
    tags: ['AI', 'Tech', 'Investment'],
  },
  {
    id: 2,
    name: '이서연',
    company: 'Design Studio Plus',
    position: 'Creative Director',
    email: 'seoyeon@designplus.co.kr',
    phone: '010-2345-6789',
    address: '서울시 서초구 서초대로 456',
    designType: 'purple',
    exchangedAt: new Date('2026-01-09T16:45:00'),
    location: {
      lat: 37.5125,
      lng: 127.0594,
      address: '강남 코엑스'
    },
    notes: 'UI/UX 리뉴얼 협업 논의',
    tags: ['Design', 'UX', 'Branding'],
  },
  {
    id: 3,
    name: '박준영',
    company: 'Venture Partners',
    position: 'Investment Manager',
    email: 'junyoung.park@vp.com',
    phone: '010-3456-7890',
    designType: 'green',
    exchangedAt: new Date('2026-01-08T11:20:00'),
    location: {
      lat: 37.5086,
      lng: 127.0632,
      address: '삼성역 인근'
    },
    tags: ['Venture', 'Investment', 'Startup'],
  },
  {
    id: 4,
    name: '최지우',
    company: 'Marketing Lab',
    position: 'Growth Hacker',
    email: 'jiwoo@marketinglab.io',
    phone: '010-4567-8901',
    designType: 'orange',
    exchangedAt: new Date('2026-01-07T10:15:00'),
    location: {
      lat: 37.5572,
      lng: 126.9239,
      address: '홍대입구역 근처'
    },
    notes: '그로스 해킹 전략 공유받기',
    voiceMemoUrl: '다음달 마케팅 캠페인 협업 가능성 높음',
    tags: ['Marketing', 'Growth', 'SNS'],
  },
  {
    id: 5,
    name: '정현우',
    company: 'BlockChain Solutions',
    position: 'Blockchain Engineer',
    email: 'hyunwoo@blockchain.dev',
    phone: '010-5678-9012',
    designType: 'pink',
    exchangedAt: new Date('2026-01-05T15:30:00'),
    location: {
      lat: 37.5512,
      lng: 126.9882,
      address: '광화문 인근'
    },
    tags: ['Blockchain', 'Web3', 'Crypto'],
  },
  {
    id: 6,
    name: '강하늘',
    company: 'Cloud Systems',
    position: 'DevOps Engineer',
    email: 'haneul@cloudsys.com',
    phone: '010-6789-0123',
    designType: 'red',
    exchangedAt: new Date('2026-01-03T09:00:00'),
    location: {
      lat: 37.3940,
      lng: 127.1110,
      address: '판교 테크노밸리'
    },
    tags: ['DevOps', 'Cloud', 'AWS'],
    deletedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5) // 5일 전 삭제
  }
];