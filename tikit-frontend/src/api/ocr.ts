import { API_BASE_URL } from '../config/api';

export interface OCRResult {
  label: string;
  text: string;
  confidence: number;
}

export interface OCRResponse {
  status: string;
  results: OCRResult[];
}

/**
 * POST /api/v1/ocr/analyze
 * 명함 이미지를 업로드하여 OCR 분석 결과를 받습니다.
 *
 * @param accessToken - 사용자 인증 토큰
 * @param imageUri - 이미지 파일 경로 (file://...)
 * @returns OCR 분석 결과
 */
export async function analyzeCardImage(accessToken: string, imageUri: string): Promise<OCRResponse> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL not configured');
  }

  const formData = new FormData();
  // React Native FormData requires specific object structure for files
  const filename = imageUri.split('/').pop() || 'card.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';

  formData.append('file', {
    uri: imageUri,
    name: filename,
    type,
  } as any);

  const response = await fetch(`${API_BASE_URL}/api/v1/ocr/analyze`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      // 'Content-Type': 'multipart/form-data' is NOT needed, fetch sets it automatically with boundary
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OCR API Errors: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  // ApiResponseWrapper 처리 (backend sends wrapped response usually)
  // Assuming backend returns ApiResponse<OCRResponse> -> { code, message, data: { status, results } }
  // or direct OCRResponse based on the backend code I saw earlier.
  // The backend controller returns ApiResponse.ok(response), so it wraps it.
  
  if (data.data) {
      return data.data;
  }
  
  // If not wrapped or structure is different
  return data;
}
