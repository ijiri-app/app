import { useFocusEffect } from 'expo-router';
import { Accelerometer } from 'expo-sensors';
import { useCallback, useEffect, useRef } from 'react';

// 민감도별 z축(화면 앞뒤 방향) 순간 변화량 기준, 단위 g. TODO: 실제 기기 여러 대로 맞추기
const THRESHOLD = [0.18, 0.35, 0.7];

/** 화면이 보이는 동안 폰 뒷면을 두드리면 onTap 호출 */
export function useBackTap(enabled: boolean, level: number, onTap: () => void) {
  const cb = useRef(onTap);
  useEffect(() => {
    cb.current = onTap;
  });

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      let prev: { x: number; y: number; z: number } | null = null;
      let last = 0;
      Accelerometer.setUpdateInterval(16);
      const sub = Accelerometer.addListener(({ x, y, z }) => {
        if (prev) {
          const dz = Math.abs(z - prev.z);
          const now = Date.now();
          // 옆으로 흔들리거나 돌리는 움직임은 제외
          if (dz > THRESHOLD[level] && dz > Math.abs(x - prev.x) * 1.5 && dz > Math.abs(y - prev.y) * 1.5 && now - last > 800) {
            last = now;
            cb.current();
          }
        }
        prev = { x, y, z };
      });
      return () => sub.remove();
    }, [enabled, level]),
  );
}
