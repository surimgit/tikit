export interface ExchangeHistoryItem {
  relationId: number;
  name: string;
  position?: string;
  company?: string;
  profileImageUrl?: string;
  date: string;
  location?: string;
}

export interface WalletExchangeHistoryResponse {
  history: ExchangeHistoryItem[];
}
