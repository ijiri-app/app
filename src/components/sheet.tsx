import { useEffect, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

export type CloseSheet = (after?: () => void) => void;

// 화면 맨 위에 덮는 바텀시트. 마운트되면 올라오고, close() 하면 내려간 뒤 onClose 호출
export function Sheet({
  title,
  right,
  onClose,
  children,
}: {
  title?: string;
  right?: (close: CloseSheet) => ReactNode;
  onClose: () => void;
  children: (close: CloseSheet) => ReactNode;
}) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(height);
  const closing = useSharedValue(false);

  useEffect(() => {
    y.set(withTiming(0, { duration: 280, easing: Easing.out(Easing.cubic) }));
  }, [y]);

  const close: CloseSheet = (after) => {
    if (closing.get()) return;
    closing.set(true);
    const done = () => {
      onClose();
      after?.();
    };
    y.set(
      withTiming(height, { duration: 220, easing: Easing.in(Easing.cubic) }, () => {
        'worklet';
        scheduleOnRN(done);
      }),
    );
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  });

  const requestClose = () => close();
  const pan = Gesture.Pan()
    .onUpdate((e) => {
      y.set(Math.max(0, e.translationY));
    })
    .onEnd((e) => {
      if (e.translationY > 100 || e.velocityY > 800) scheduleOnRN(requestClose);
      else y.set(withTiming(0, { duration: 180 }));
    });

  const backdrop = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, height * 0.6], [1, 0], 'clamp') }));
  const panel = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(5,6,8,0.78)' }, backdrop]}>
        <Pressable style={{ flex: 1 }} onPress={requestClose} accessibilityLabel="닫기" />
      </Animated.View>
      <KeyboardAvoidingView
        pointerEvents="box-none"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1 justify-end">
        <Animated.View style={panel}>
          <View
            className="rounded-t-[28px] bg-surface1 px-5 pt-3"
            style={{ paddingBottom: Math.max(insets.bottom, 28), maxHeight: height - insets.top - 24 }}>
            <GestureDetector gesture={pan}>
              <View collapsable={false} className="gap-4 pb-3">
                <View className="h-1 w-10 self-center rounded-sm bg-lineStrong" />
                {title && (
                  <View className="flex-row items-center justify-between pt-1">
                    <Text className="font-sans-semibold text-2xl text-text1">{title}</Text>
                    {right?.(close)}
                  </View>
                )}
              </View>
            </GestureDetector>
            {children(close)}
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

export function SheetTextButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole="button">
      <Text className="font-sans-semibold text-[15px] text-text1">{label}</Text>
    </Pressable>
  );
}
