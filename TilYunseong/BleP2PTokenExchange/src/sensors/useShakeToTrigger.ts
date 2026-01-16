/* file: /src/sensors/useShakeToTrigger.ts */
import { useEffect, useRef } from 'react';
import { accelerometer, SensorTypes, setUpdateIntervalForType } from 'react-native-sensors';

type Params = {
  enabled: boolean;
  onShake: () => void;

  /**
   * 임계값(가속도 크기). 일반적으로 1g 근처가 기본이므로,
   * “흔들기”는 1.6~2.2 정도로 잡는 편이 많습니다.
   */
  threshold?: number;

  /**
   * 연속 트리거 방지(디바운스) ms
   */
  debounceMs?: number;

  /**
   * 샘플링 주기 ms
   */
  intervalMs?: number;
};

export function useShakeToTrigger(params: Params) {
  const {
    enabled,
    onShake,
    threshold = 1.9,
    debounceMs = 1200,
    intervalMs = 120,
  } = params;

  const lastFireRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    setUpdateIntervalForType(SensorTypes.accelerometer, intervalMs);

    const sub = accelerometer.subscribe(({ x, y, z }) => {
      const now = Date.now();
      const mag = Math.sqrt(x * x + y * y + z * z);

      if (mag >= threshold && now - lastFireRef.current >= debounceMs) {
        lastFireRef.current = now;
        onShake();
      }
    });

    return () => {
      sub.unsubscribe();
    };
  }, [enabled, onShake, threshold, debounceMs, intervalMs]);
}
