/* file: /src/permissions/blePermissions.ts */
import { Platform } from 'react-native';
import {
  check,
  request,
  RESULTS,
  PERMISSIONS,
  openSettings,
} from 'react-native-permissions';

type PermissionState = 'unknown' | 'granted' | 'denied' | 'blocked';

async function resolve(result: string): Promise<PermissionState> {
  switch (result) {
    case RESULTS.GRANTED:
    case RESULTS.LIMITED:
      return 'granted';
    case RESULTS.BLOCKED:
      return 'blocked';
    case RESULTS.DENIED:
      return 'denied';
    default:
      return 'unknown';
  }
}

export async function ensureBlePermissions(): Promise<PermissionState> {
  if (Platform.OS === 'ios') {
    // iOS는 bluetooth 권한을 명시적으로 "request"로 올리기보다,
    // 실제 BLE 동작 시 시스템 팝업이 뜨는 구조인 경우가 많습니다.
    // 여기서는 일단 check만 하고, denied면 request 시도합니다.
    const p = PERMISSIONS.IOS.BLUETOOTH_PERIPHERAL;
    const c = await check(p);
    if (c === RESULTS.GRANTED || c === RESULTS.LIMITED) return 'granted';
    const r = await request(p);
    return resolve(r);
  }

  // Android
  // Android 12+ : BLUETOOTH_SCAN/ADVERTISE/CONNECT
  // Android 11 이하 : LOCATION(스캔에 필요)
  if (Platform.Version >= 31) {
    const scan = PERMISSIONS.ANDROID.BLUETOOTH_SCAN;
    const adv = PERMISSIONS.ANDROID.BLUETOOTH_ADVERTISE;
    const conn = PERMISSIONS.ANDROID.BLUETOOTH_CONNECT;

    const cs = await check(scan);
    const ca = await check(adv);
    const cc = await check(conn);

    const allGranted =
      (cs === RESULTS.GRANTED || cs === RESULTS.LIMITED) &&
      (ca === RESULTS.GRANTED || ca === RESULTS.LIMITED) &&
      (cc === RESULTS.GRANTED || cc === RESULTS.LIMITED);

    if (allGranted) return 'granted';

    const rs = await request(scan);
    const ra = await request(adv);
    const rc = await request(conn);

    const ok =
      (rs === RESULTS.GRANTED || rs === RESULTS.LIMITED) &&
      (ra === RESULTS.GRANTED || ra === RESULTS.LIMITED) &&
      (rc === RESULTS.GRANTED || rc === RESULTS.LIMITED);

    return ok ? 'granted' : 'denied';
  } else {
    const loc = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
    const c = await check(loc);
    if (c === RESULTS.GRANTED) return 'granted';
    const r = await request(loc);
    return resolve(r);
  }
}

export async function goToSettings(): Promise<void> {
  await openSettings();
}
