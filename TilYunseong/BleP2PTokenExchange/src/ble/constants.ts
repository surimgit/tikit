/* file: /src/ble/constants.ts */
export const BLE_SERVICE_UUID = '0000FEED-0000-1000-8000-00805F9B34FB';

/**
 * Manufacturer Data Payload Format (총 1 + 16 bytes 권장):
 * [0]   : frameType (0x01 = TOKEN, 0x02 = ACK)
 * [1..16]: token(16 bytes)
 *
 * - TOKEN 프레임: 내 토큰을 광고
 * - ACK 프레임: "내가 (상대 토큰)을 봤다"를 알리기 위해, 본 토큰(상대 토큰)을 넣어 광고
 */
export enum FrameType {
  TOKEN = 0x01,
  ACK = 0x02,
}

export const TOKEN_BYTES_LEN = 16;

// 광고/스캔 주기(앱 수준 타이머)
export const ADVERTISING_ROTATION_MS = 900;
export const HANDSHAKE_DEFAULT_MS = 15_000;
