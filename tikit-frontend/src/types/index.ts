// Core types for Smart Connect platform

export interface BusinessCard {
  id?: string;
  name: string;
  company?: string;
  position?: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  notes?: string;
  designType?: 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'red' | 'brown';
  imageUrl?: string;
  voiceMemoUrl?: string;
  isMainCard?: boolean;
  location?: {
    lat?: number;
    lng?: number;
    latitude?: number;
    longitude?: number;
    address?: string;
    placeName?: string;
  };
  exchangedAt?: Date;
  sharedWith?: SharedWithEntry[];
  history?: CardHistoryEntry[];
  deletedAt?: Date;
  tags?: string[];
  category?: 'work' | 'school' | 'fan' | 'game' | string;
}

export interface CardHistoryEntry {
  id: string;
  timestamp: Date;
  changes: {
    field: string;
    oldValue?: string;
    newValue?: string;
  }[];
  snapshot: Partial<BusinessCard>;
}

export interface SharedWithEntry {
  id: string;
  userId: string;
  userName: string;
  userCompany?: string;
  sharedAt: Date;
  deletedAt?: Date;
}

export interface Notification {
  id: string;
  type: 'card_updated' | 'card_exchanged' | 'guestbook_added';
  title: string;
  message: string;
  cardId: string;
  cardName: string;
  // cardCategory: CardCategory;
  timestamp: Date;
  isRead: boolean;
  changeDetails?: {
    field: string;
    oldValue: string;
    newValue: string;
  }[];
}


export interface CategoryDesign {
  id: string;
  label: string;
  bg: string;       // ✅ 이 줄을 추가하세요! (단색 배경용)
  gradient: string[]; // ✅ 그라데이션용 색상 배열 (LinearGradient용)
  icon?: any;
  textColor?: string; // 텍스트 색상 (선택)
}


export interface ExchangeSession {
  status: 'idle' | 'ready' | 'matching' | 'confirming' | 'completed';
  matchedUser?: BusinessCard;
}

export type ViewType = 'exchange' | 'contacts' | 'create' | 'map' | 'mycards' | 'notifications' | 'chat' | 'chat_detail' | 'biometric' | 'nfc_exchange' | 'account' | 'notices' | 'guide' | 'settings' | 'login';