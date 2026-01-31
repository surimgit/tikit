// API 공통 타입 정의

// 단순 처리 결과 응답 data
export interface SimpleResultResponse {
  result: string;
}


// 모든 REST API의 공통 응답 포맷
export interface ApiResponse {
  code: string;
  message: string;
  data?: any;
}


// 필드 단위 오류 정보
export interface ErrorFieldError {
  field: string;
  reason: string;
}


// 표준 에러 응답 포맷
export interface ErrorResponse {
  code: string;
  message: string;
  errors?: ErrorFieldError[];
}