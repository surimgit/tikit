import { apiFetch } from '@/utils/http';
import type {
    WalletCardDetailResponse,
    WalletDeleteResponse,
    WalletTrashListResponse,
    WalletCardListResponse,
    WalletSyncResponse,
    MetPlaceLocationResponse,
    WalletRestoreResponse,
    WalletFindCardOwnerResponse
} from '@/types/wallet';


// 명함 삭제
export const deleteWalletCard = (accessToken: string, cardId: number) =>
  apiFetch<WalletDeleteResponse>(`/api/v1/wallet/cards/${cardId}`, {
    method: 'DELETE',
    accessToken,
  });


// 명함 복구
export const restoreWalletCard = (accessToken: string, cardId: number) =>
  apiFetch<WalletRestoreResponse>(`/api/v1/wallet/restore/${cardId}`, {
    method: 'PATCH',
    accessToken,
  });


// 휴지통 영구 삭제
export const deleteWalletTrashCard = (accessToken: string, cardId: number) =>
  apiFetch<WalletDeleteResponse>(`/api/v1/wallet/trash/${cardId}`, {
    method: 'DELETE',
    accessToken,
  });


// 휴지통 리스트 가져오기
export const fetchWalletTrashList = (accessToken: string) =>
  apiFetch<WalletTrashListResponse>('/api/v1/wallet/trash', {
    method: 'GET',
    accessToken,
  });


// 명함첩 업데이트 체크
export const checkWalletSync = (accessToken: string, lastUpdateId: number) =>
  apiFetch<WalletSyncResponse>(`/api/v1/wallet/sync?lastUpdateId=${encodeURIComponent(lastUpdateId)}`, {
    method: 'GET',
    accessToken,
  });


// 최초 전체 동기화
export const fetchWalletCardList = (accessToken: string) =>
	apiFetch<WalletSyncResponse>('/api/v1/wallet/sync/full', {
		method: 'GET',
		accessToken,
  });


// 명함첩 목록 조회
export const fetchWalletCards = async (accessToken: string) =>
	apiFetch<WalletCardListResponse>('/api/v1/wallet/cards', {
		method: 'GET',
		accessToken,
	});


// 명함첩 상세 조회
export const fetchWalletCardDetail = (accessToken: string, cardId: number) =>
	apiFetch<WalletCardDetailResponse>(`/api/v1/wallet/cards/${cardId}`, {
		method: 'GET',
		accessToken,
	});


// WALL-09 만난 장소 조회
export const fetchMetLocation = (accessToken: string, cardId: number) =>
	apiFetch<MetPlaceLocationResponse>(`/api/v1/wallet/cards/${cardId}/met-location`, {
		method: 'GET',
		accessToken,
	});


// 명함 주인 id 조회
export const fetchWalletCardOwnerId = (accessToken: string, cardId: number) =>
  apiFetch<WalletFindCardOwnerResponse>(`/api/v1/wallet/cards/${cardId}/owner-id`, {
    method: 'GET',
    accessToken,
  });