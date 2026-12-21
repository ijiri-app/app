import * as Haptics from 'expo-haptics';

import { useApp } from '@/components/app-store';

/** 설정에서 진동을 끄면 아무 일도 하지 않음 */
export function useHaptic() {
  const { haptics } = useApp();
  return () => {
    if (haptics) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };
}
