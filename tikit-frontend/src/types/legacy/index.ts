// Core types for Smart Connect platform

export interface BusinessCard {
    id?: number;
    name: string;
    company?: string;
    position?: string;
    email?: string;
    phone?: string;
    address?: string;
    website?: string;
    notes?: string;
    designType?: 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'red';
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
  id: number;
  name: string;
  company?: string;
  position?: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  notes?: string;
  designType?: 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'red';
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
    cardId: number;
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

export interface ExchangeSession {
    status: 'idle' | 'ready' | 'matching' | 'confirming' | 'success' | 'completed';
    matchedUser?: BusinessCard;
}

export type ViewType =
    | 'exchange'
    | 'contacts'
    | 'create'
    | 'map'
    | 'mycards'
    | 'notifications'
    | 'chat'
    | 'biometric'
    | 'nfc_exchange'
    | 'chat_list';
