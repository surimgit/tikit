// 공통 API 호출 유틸리티 (axios 기반)
import type { AxiosError, AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
// @ts-ignore
import axios from "axios/dist/axios.min.js";
import { API_BASE_URL } from '@/config/api';
import type { ApiResponse, ErrorResponse, ErrorFieldError } from '@/types/api';

// API 결과 타입 (타입 가드 가능)
export type ApiResult<T> =
    | { success: true; code: 'SU'; message: string; data: T }
    | { success: false; code: string; message: string; errors?: ErrorFieldError[] };

// 타입 가드 함수
export function isSuccess<T>(result: ApiResult<T>): result is { success: true; code: 'SU'; message: string; data: T } {
    return result.success === true;
}

export function isError<T>(
    result: ApiResult<T>,
): result is { success: false; code: string; message: string; errors?: ErrorFieldError[] } {
    return result.success === false;
}

// axios 인스턴스 생성
const apiClient: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// 요청 인터셉터
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    },
);

// 응답 인터셉터 - ApiResponse<T> 래핑 해제
apiClient.interceptors.response.use(
    (response) => {
        // 204 No Content
        if (response.status === 204) {
            return response;
        }

        // ApiResponse<T> 형식이면 data만 추출
        const data = response.data;
        if (data && typeof data === 'object' && 'code' in data && 'message' in data) {
            if (data.code === 'SU') {
                response.data = data.data; // data 필드만 추출
            }
        }

        return response;
    },
    (error: AxiosError) => {
        // 네트워크 에러 또는 타임아웃
        if (!error.response) {
            console.error('[API] ❌ 응답 없음 (네트워크 에러):', {
                message: error.message,
                code: error.code,
                config: error.config ? {
                    url: error.config.url,
                    method: error.config.method,
                    baseURL: error.config.baseURL,
                    timeout: error.config.timeout
                } : 'no config',
                isAxiosError: error.isAxiosError
            });
            const errorResponse: ErrorResponse = {
                code: 'NETWORK_ERROR',
                message: error.message || '네트워크 오류가 발생했습니다.',
            };
            return Promise.reject(errorResponse);
        }

        // HTTP 에러 응답
        const responseData = error.response.data;

        // ErrorResponse 형식이면 그대로 전달
        if (responseData && typeof responseData === 'object' && 'code' in responseData && 'message' in responseData) {
            return Promise.reject(responseData as ErrorResponse);
        }

        // 일반 에러
        const errorResponse: ErrorResponse = {
            code: `HTTP_${error.response.status}`,
            message: (responseData as any)?.message || `HTTP 오류: ${error.response.status}`,
        };
        return Promise.reject(errorResponse);
    },
);

// 편의 함수들
export const api = {
    get: <T = any>(url: string, config?: AxiosRequestConfig) => apiClient.get<T>(url, config).then((res) => res.data),

    post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
        apiClient.post<T>(url, data, config).then((res) => res.data),

    put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
        apiClient.put<T>(url, data, config).then((res) => res.data),

    patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
        apiClient.patch<T>(url, data, config).then((res) => res.data),

    delete: <T = any>(url: string, config?: AxiosRequestConfig) =>
        apiClient.delete<T>(url, config).then((res) => res.data),
};

// 기존 apiFetch 호환성 유지 (하위 호환)
type ApiFetchOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    accessToken?: string;
    body?: any;
    params?: Record<string, any>;
    headers?: Record<string, string>;
};

export async function apiFetch<T>(path: string, opts: ApiFetchOptions = {}): Promise<ApiResult<T>> {
    const { method = 'GET', accessToken, body, params, headers = {} } = opts;

    const config: AxiosRequestConfig = {
        method,
        url: path,
        params,
        data: body,
        headers: {
            ...headers,
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
    };

    console.log(`[API] ${method} ${path}`, { body, params, hasToken: !!accessToken });

    try {
        const response = await apiClient.request<T>(config);
        console.log(`[API] ✅ 응답 ${response.status}:`, response.data);

        return {
            success: true,
            code: 'SU',
            message: '성공',
            data: response.data,
        };
    } catch (error) {
        // 인터셉터에서 ErrorResponse로 변환됨
        const err = error as ErrorResponse;
        console.error(`[API] ❌ 에러:`, err);
        return {
            success: false,
            code: err.code || 'UNKNOWN_ERROR',
            message: err.message || '알 수 없는 오류',
            errors: err.errors,
        };
    }
}

export default apiClient;
