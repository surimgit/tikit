/* file: /src/ble/frames.ts */
import { FrameType, TOKEN_BYTES_LEN } from './constants';
import { base64ToBytes, bytesToBase64 } from '../utils/encoding';

export type BleFrame =
  | { type: FrameType.TOKEN; token: Uint8Array }
  | { type: FrameType.ACK; token: Uint8Array };

export function buildFrame(type: FrameType, token: Uint8Array): Uint8Array {
  if (token.length !== TOKEN_BYTES_LEN) {
    throw new Error(`token must be ${TOKEN_BYTES_LEN} bytes`);
  }
  const out = new Uint8Array(1 + TOKEN_BYTES_LEN);
  out[0] = type;
  out.set(token, 1);
  return out;
}

export function encodeFrameToManufacturerDataB64(frame: BleFrame): string {
  const bytes = buildFrame(frame.type, frame.token);
  return bytesToBase64(bytes);
}

export function parseManufacturerDataB64(b64: string): BleFrame | null {
  try {
    const bytes = base64ToBytes(b64);
    if (bytes.length < 1 + TOKEN_BYTES_LEN) return null;
    const type = bytes[0] as FrameType;
    const token = bytes.slice(1, 1 + TOKEN_BYTES_LEN);
    if (type !== FrameType.TOKEN && type !== FrameType.ACK) return null;
    return type === FrameType.TOKEN
      ? { type: FrameType.TOKEN, token }
      : { type: FrameType.ACK, token };
  } catch {
    return null;
  }
}
