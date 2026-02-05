export type ViewType = 'exchange' | 'contacts' | 'chat' | 'biometric' | 'mycards' | 'map' | 'notifications' | 'nfc_exchange';

import { WalletCardSummary } from './wallet';
export type BusinessCard = WalletCardSummary;
export * from './wallet';
export * from './mycard';
export * from './notification';
export * from './chat';
