import { apiFetch } from "@/utils/http";
import type { 
    MyCardListResponse,
    MyCardDetailResponse,
    MyCardDeleteResponse,
    MyCardPatchRequest,
    MyCardCreateRequest,
    MyCardPatchResponse,
    MyCardCreateResponse,
 } from "@/types/mycard";


 // 내 명함 삭제
export const deleteMyCard = (accessToken: string, cardId: number) =>
  apiFetch<MyCardDeleteResponse>(`/api/v1/my-cards/${cardId}`, {
    method: "DELETE",
    accessToken,
  });


// 내 명함 목록 조회
export const fetchMyCardList = (accessToken: string) =>
  apiFetch<MyCardListResponse>("/api/v1/my-cards", {
    method: "GET",
    accessToken,
  });


// 내 명함 상세 조회
export const fetchMyCardDetail = (accessToken: string, cardId: number) =>
  apiFetch<MyCardDetailResponse>(`/api/v1/my-cards/${cardId}`, {
    method: "GET",
    accessToken,
  });


// 내 명함 수정
export const updateMyCard = (accessToken: string, cardId: number, data: MyCardPatchRequest) =>
  apiFetch<MyCardPatchResponse>(`/api/v1/my-cards/${cardId}`, {
    method: "PATCH",
    accessToken,
    body: JSON.stringify(data),
  });


// 내 명함 생성
export const createMyCard = (accessToken: string, data: MyCardCreateRequest) =>
  apiFetch<MyCardCreateResponse>("/api/v1/my-cards", {
    method: "POST",
    accessToken,
    body: JSON.stringify(data),
  });


// 대표(메인) 명함 설정
export const setMyCardAsMain = (accessToken: string, mainCardId: number) =>
  apiFetch<MyCardPatchResponse>(`/api/v1/my-cards/default`, {
    method: "PUT",
    accessToken,
    body: JSON.stringify({ mainCardId }),
  });