export type ViewType =
    | 'exchange'
    | 'contacts'
    | 'chat'
    | 'chat_detail'
    | 'biometric'
    | 'mycards'
    | 'mycard_detail'
    | 'map'
    | 'notifications'
    | 'nfc_exchange'
    | 'account'
    | 'notices'
    | 'guide'
    | 'settings'
    | 'invite_user';

import { WalletCardSummary } from './wallet';
export type BusinessCard = WalletCardSummary;
export * from './wallet';
export * from './mycard';
export * from './notification';
export * from './chat';
