import { Image } from 'expo-image';
import { useEffect, useSyncExternalStore } from 'react';
import { AccessibilityInfo, Keyboard, Pressable, Text, View } from 'react-native';
import Animated, { FadeOutDown, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ToastItem = {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
  action?: { label: string; onPress: () => void };
  /** 띄울 때 키보드가 올라와 있으면 그 위에 놓음 */
  keyboard: number;
  lift: number;
};

let current: ToastItem | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const emit = (item: ToastItem | null) => {
  current = item;
  listeners.forEach((l) => l());
};

type Options = {
  action?: ToastItem['action'];
  /** 아래 버튼이 여러 줄인 화면에서 그만큼 더 위로 */
  lift?: number;
};
const show =
  (type: ToastItem['type']) =>
  (message: string, { action, lift = 0 }: Options = {}) => {
    emit({ id: nextId++, message, type, action, lift, keyboard: Keyboard.isVisible() ? (Keyboard.metrics()?.height ?? 0) : 0 });
    AccessibilityInfo.announceForAccessibility(message);
  };

/** 어디서든 호출: toast.success('담았어요', { action: { label: '보기', onPress } }) */
export const toast = { success: show('success'), error: show('error'), info: show('info') };

// 한 번에 하나만. 새 토스트가 오면 바로 교체
export function ToastHost() {
  const item = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!item) return;
    const id = setTimeout(() => emit(null), item.action ? 4000 : 2500);
    return () => clearTimeout(id);
  }, [item]);

  if (!item) return null;
  // 기본 위치는 떠 있는 탭바(64) 바로 위
  const bottom = item.keyboard > 0 ? item.keyboard + 12 : Math.max(insets.bottom, 40) + 76 + item.lift;

  return (
    <View pointerEvents="box-none" className="absolute left-0 right-0 px-5" style={{ bottom }}>
      <Animated.View key={item.id} entering={SlideInDown.duration(260)} exiting={FadeOutDown.duration(180)}>
        <Pressable
          onPress={() => emit(null)}
          accessibilityRole="alert"
          className="min-h-[52px] flex-row items-center gap-3 rounded-xl border border-lineStrong bg-surface4 px-4 py-3"
          style={{ boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.35)' }}>
          {item.type !== 'info' && (
            <View
              className={`size-5 items-center justify-center rounded-full ${item.type === 'success' ? 'bg-accent' : 'bg-danger'}`}>
              <Image
                source={
                  item.type === 'success' ? require('@/assets/icons/check-on.svg') : require('@/assets/icons/x-16.svg')
                }
                style={{ width: 12, height: 12 }}
                tintColor="#FFFFFF"
              />
            </View>
          )}
          <Text className="flex-1 font-sans-medium text-[15px] text-text1">{item.message}</Text>
          {item.action && (
            <Pressable
              hitSlop={12}
              accessibilityRole="button"
              onPress={() => {
                emit(null);
                item.action?.onPress();
              }}>
              <Text className="font-sans-semibold text-[15px] text-[#8FB3FF]">{item.action.label}</Text>
            </Pressable>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
}
