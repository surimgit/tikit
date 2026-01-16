/* file: /src/utils/encoding.ts */
import { toByteArray, fromByteArray } from 'base64-js';
import 'react-native-get-random-values';

export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().toLowerCase();
  if (clean.length % 2 !== 0) throw new Error('Invalid hex length');
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToBase64(bytes: Uint8Array): string {
  return fromByteArray(bytes);
}

export function base64ToBytes(b64: string): Uint8Array {
  return toByteArray(b64);
}

export function randomBytes(len: number): Uint8Array {
  const arr = new Uint8Array(len);
  // RN polyfill: react-native-get-random-values
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (global as any).crypto.getRandomValues(arr);
  return arr;
}
