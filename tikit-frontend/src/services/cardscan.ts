// src/api/cardscan.ts
import { apiFetch } from "@/utils/http";
import type { 
    CardScanRequest,
    CardScanResultResponse,
    CardScanResponse
} from "@/types/cardscan";
import { requestCardScanMultipart } from "@/utils/imgupload";

// 스캔 결과 조회 (이 경로는 서버 실제 경로에 맞추기)
export const getCardScanResult = (accessToken: string, jobId: string) =>
  apiFetch<CardScanResultResponse>(`/api/v1/cards/scan/${jobId}`, {
    method: "GET",
    accessToken,
  });

// 명함 스캔 요청 (multipart/form-data)
export const createCardScan = (accessToken: string, data: CardScanRequest): Promise<CardScanResponse> =>
  requestCardScanMultipart(accessToken, data);
