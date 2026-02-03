import { API_BASE_URL } from '../config/api';

export interface ScanItem {
  text: string;
  label: string;
  confidence: number;
}

export interface CardScanResponse {
  jobId: string;
  status: 'PROCESSING' | 'DONE' | 'FAILED';
  name?: string;
  email?: string;
  phoneNumber?: string;
  organization?: string;
  position?: string;
  items?: ScanItem[];
  occurredAt?: string;
}

/**
 * POST /api/v1/cards/scan
 * 명함 이미지를 업로드하여 OCR 작업(job)을 시작합니다.
 */
export async function requestCardScan(accessToken: string, imageUri: string): Promise<string> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL not configured');
  }

  const formData = new FormData();
  const filename = imageUri.split('/').pop() || 'card.jpg';
  const match = /\.(\w+)$/.exec(filename);
  const type = match ? `image/${match[1]}` : 'image/jpeg';

  formData.append('file', {
    uri: imageUri,
    name: filename,
    type,
  } as any);

  const response = await fetch(`${API_BASE_URL}/api/v1/cards/scan`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Scan Request Failed: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  // ApiResponse: { code, message, data: { jobId: ... } }
  // Check 'data' field first, fallback to 'result' or root for robustness
  const payload = data.data || data.result || data;
  
  if (payload && payload.jobId) {
      return payload.jobId;
  }
  console.error("Scan Request Response:", data);
  throw new Error('Invalid response: No jobId returned');
}

/**
 * GET /api/v1/cards/scan/{jobId}
 * OCR 작업 결과를 조회합니다.
 */
export async function getScanResult(accessToken: string, jobId: string): Promise<CardScanResponse> {
    if (!API_BASE_URL) {
      throw new Error('API_BASE_URL not configured');
    }
  
    const response = await fetch(`${API_BASE_URL}/api/v1/cards/scan/${jobId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Get Result Failed: ${response.status} ${errorText}`);
    }
  
    const json = await response.json();
    // ApiResponse: { code, message, data: { ... } }
    // Controller returns ApiResponse<CardScanResultResponse>
    // However, global response advice might unwrap it or logger prints body directly.
    // Try to find the inner object.
    const result = json.data || json.result || json;

    return result; 
}
