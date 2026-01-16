/* file: /src/ble/scanner.ts */
import { BleManager, Device } from 'react-native-ble-plx';
import { BLE_SERVICE_UUID } from './constants';

export type ScanEvent = {
  device: Device;
  manufacturerDataB64?: string | null;
  serviceUuids?: string[] | null;
};

export class Scanner {
  private manager: BleManager;
  private scanning = false;

  constructor() {
    this.manager = new BleManager();
  }

  public isScanning(): boolean {
    return this.scanning;
  }

  public destroy(): void {
    try {
      this.manager.destroy();
    } catch {
      // ignore
    }
  }

  public async start(onEvent: (ev: ScanEvent) => void): Promise<void> {
    if (this.scanning) return;

    this.scanning = true;

    // service UUID 필터를 주면 일부 기기에서 manufacturerData가 누락되는 케이스가 있어,
    // 여기서는 "필터 없이" 스캔 후, 발견된 device.serviceUUIDs로 2차 필터링합니다.
    this.manager.startDeviceScan(null, { allowDuplicates: true }, (error, device) => {
      if (error || !device) return;

      const su = device.serviceUUIDs ?? [];
      const hasOurService =
        su.map((x) => x.toLowerCase()).includes(BLE_SERVICE_UUID.toLowerCase());

      if (!hasOurService) return;

      onEvent({
        device,
        manufacturerDataB64: device.manufacturerData,
        serviceUuids: device.serviceUUIDs,
      });
    });
  }

  public async stop(): Promise<void> {
    if (!this.scanning) return;
    try {
      this.manager.stopDeviceScan();
    } finally {
      this.scanning = false;
    }
  }
}
