// 공통 API 호출 유틸리티
// content type: application/json 기준
// 응답은 json 또는 text인 경우만 처리 (이미지 등 바이너리는 미지원)
import { API_BASE_URL } from "@/config/api";
import type { ApiResponse, ErrorResponse, ErrorFieldError } from "@/types/api";

type QueryPrimitive = string | number | boolean;
type QueryValue = QueryPrimitive | null | undefined;
type QueryParamValue = QueryValue | QueryValue[];


// 에러 객체 표준화
export class ApiError extends Error {
  status?: number;
  code?: string;
  errors?: ErrorFieldError[];
  rawBody?: unknown;

  constructor(message: string, opts?: { status?: number; code?: string; errors?: ErrorFieldError[]; rawBody?: unknown }) {
    super(message);
    this.name = "ApiError";
    this.status = opts?.status;
    this.code = opts?.code;
    this.errors = opts?.errors;
    this.rawBody = opts?.rawBody;
  }
}

function isObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null;
}

function isApiResponse<T>(x: unknown): x is ApiResponse<T> {
  return isObject(x) && typeof x.code === "string" && typeof x.message === "string";
}

function isErrorResponse(x: unknown): x is ErrorResponse {
  return isObject(x) && typeof x.code === "string" && typeof x.message === "string";
}

async function readBody(res: Response): Promise<{ body: unknown; rawText?: string }> {
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  // JSON 우선, 실패 시 text fallback
  if (isJson) {
    try {
      const body = await res.json();
      return { body };
    } catch {
      try {
        const rawText = await res.text();
        return { body: rawText, rawText };
      } catch {
        return { body: null };
      }
    }
  }

  // 비-JSON: text
  try {
    const rawText = await res.text();
    return { body: rawText, rawText };
  } catch {
    return { body: null };
  }
}

function extractErrorMessage(body: unknown, status: number): { message: string; code?: string; errors?: ErrorFieldError[] } {
  // 표준 에러 포맷
  if (isErrorResponse(body)) {
    return { message: body.message || `HTTP ${status}`, code: body.code, errors: body.errors };
  }

  // 일반 JSON에 message만 있는 경우
  if (isObject(body) && typeof body.message === "string") {
    return { message: body.message || `HTTP ${status}` };
  }

  // 텍스트(또는 HTML)인 경우 일부 잘라서 포함
  if (typeof body === "string" && body.trim().length > 0) {
    const snippet = body.trim().slice(0, 300);
    return { message: `HTTP ${status}: ${snippet}` };
  }

  return { message: `HTTP ${status}` };
}

type ApiFetchOptions = RequestInit & {
  accessToken?: string;
  /** true면 {code,message,data} 래핑을 기대하고 data 없으면 에러 */
  expectWrapped?: boolean;

  /** query string params */
  params?: Record<string, QueryParamValue>;
};


// URL 빌더 (쿼리 스트링 포함)
function buildUrl(path: string, params?: Record<string, QueryParamValue>): string {
  if (!params) return `${API_BASE_URL}${path}`;

  const [pathname, existingQuery] = path.split("?");
  const qs = new URLSearchParams(existingQuery ?? "");

  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;

    if (Array.isArray(v)) {
      for (const item of v) {
        if (item === undefined || item === null) continue;
        qs.append(k, String(item));
      }
    } else {
      qs.set(k, String(v));
    }
  }

  const query = qs.toString();
  return query ? `${API_BASE_URL}${pathname}?${query}` : `${API_BASE_URL}${pathname}`;
}



// 범용 API 호출 함수
export async function apiFetch<T>(path: string, opts: ApiFetchOptions = {}): Promise<T> {
  // expectWrapped 기본값 true, 왜냐하면 대부분의 API가 data객체로 래핑된 응답을 주기 때문 (data로 묶이지 않으면 명시적으로 false 처리)
  // ...rest는 method, body, 기타 fetch 옵션들
  if (!API_BASE_URL)
    throw new ApiError("API base URL이 설정되지 않았습니다.", { rawBody: { path } });
  const { accessToken, headers, expectWrapped = true, params, ...rest } = opts;

  const url = buildUrl(path, params);

  // URL로 요청
  let response: Response;
  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;
  
  try {
    response = await fetch(url, {
      ...rest,
      headers: {
        // hearders에 form-data인경우 content-type 절대 넣지말것
        // 기본 설정 - application/json
        ...(isFormData ? {} : {"Content-Type": "application/json"}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...(headers ?? {}),
      },
    });
  } catch (e: unknown) {
    const msg =
    e instanceof Error ? e.message : typeof e === "string" ? e : "fetch failed";

    throw new ApiError(`네트워크 오류: ${msg}`, { rawBody: e });
  }
  const { body } = await readBody(response);

  // 204 No Content 처리
  if (response.status === 204) {
    // 바디 없음이 정상
    return undefined as unknown as T; // 또는 null 정책
  }

  // 오류 응답 처리
  if (!response.ok) {
    const extracted = extractErrorMessage(body, response.status);
    throw new ApiError(extracted.message, {
      status: response.status,
      code: extracted.code,
      errors: extracted.errors,
      rawBody: body,
    });
  }

  // 성공 응답 처리
  if (isApiResponse<T>(body)) {
    // 래핑을 기대하면 data가 없으면 오류 처리
    if (expectWrapped) {
      if (body.data === undefined) {
        throw new ApiError("서버 응답에 data가 없습니다.", { status: response.status, code: body.code, rawBody: body });
      }
      return body.data;
    }

    // 래핑이지만 data가 없으면(일부 API가 data 없이 줄 때) → null로 처리하거나 정책 선택
    return (body.data as T) ?? (undefined as unknown as T);
  }

  // 래핑이 아닌 순수 JSON/텍스트면 그대로
  return body as T;
}
