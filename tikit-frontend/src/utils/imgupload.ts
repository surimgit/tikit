import { API_BASE_URL } from "@/config/api";
import type { CardScanRequest, CardScanResponse } from "@/types/cardscan";

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function isWrapped<T>(x: unknown): x is { code: string; message: string; data?: T } {
  return isObject(x) && typeof (x as any).code === "string" && typeof (x as any).message === "string";
}

/**
 * 서버 스펙:
 * - multipart/form-data
 * - 파일 필드명: "file"
 * - 서버 타입: MultipartFile
 */
export async function requestCardScanMultipart(
  accessToken: string,
  request: CardScanRequest
): Promise<CardScanResponse> {
  if (!API_BASE_URL) {
    throw new Error("API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.");
  }

  const form = new FormData();
  form.append("file", request.image as any); // ✅ 필드명 file

  // Content-Type 직접 세팅 금지 (boundary 자동)
  const response = await fetch(`${API_BASE_URL}/api/v1/cards/scan`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: form,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`명함 스캔 요청 실패 (${response.status}): ${text || "알 수 없는 오류"}`);
  }

  const body: unknown = await response.json();

  // 공통 래핑이면 data 추출
  if (isWrapped<CardScanResponse>(body)) {
    if (!body.data) throw new Error("서버 응답에 data가 없습니다.");
    return body.data;
  }

  return body as CardScanResponse;
}
