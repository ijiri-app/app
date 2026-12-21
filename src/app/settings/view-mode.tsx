import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp, type ViewMode } from '@/components/app-store';
import { Radio, SectionTitle, Segmented } from '@/components/menu';
import { ScreenHeader } from '@/components/screen-header';
import { useBackTap } from '@/components/use-back-tap';
import { useHaptic } from '@/components/use-haptic';

const MODES: { value: ViewMode; title: string; desc: string }[] = [
  { value: 'both', title: '둘 다 (기본)', desc: '뒷면을 쳐도, 사진을 눌러도 돼요' },
  { value: 'back', title: '폰 뒷면 톡', desc: '폰 뒤를 가볍게 치면 부품이 튀어나와요' },
  { value: 'photo', title: '사진 톡', desc: '사진을 누르면 부품이 튀어나와요' },
];
const LEVELS = [
  { value: '0', label: '약하게' },
  { value: '1', label: '보통' },
  { value: '2', label: '강하게' },
];
const HINTS = ['살짝만 쳐도 인식해요', '대부분 폰에 맞는 세기예요', '세게 쳐야 인식해요'];

// 디자인 "설정 · 부품 보기 방식"
export default function ViewModeSettings() {
  const { viewMode, tapLevel, set } = useApp();
  const haptic = useHaptic();
  const [hits, setHits] = useState(0);
  const usesBack = viewMode !== 'photo';

  useBackTap(usesBack, tapLevel, () => {
    haptic();
    setHits((n) => n + 1);
  });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="부품 보기 방식" />
      </View>
      <ScrollView contentContainerClassName="gap-6 pb-14 pt-6">
        <View className="gap-4 px-5">
          <Text className="font-sans text-[15px] text-text3">게시물 사진에서 오너가 단 부품을 띄우는 방법이에요.</Text>
          <View className="gap-2">
            {MODES.map((m) => {
              const on = m.value === viewMode;
              return (
                <Pressable
                  key={m.value}
                  onPress={() => set({ viewMode: m.value })}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  className={`min-h-[72px] flex-row items-center gap-3.5 rounded-xl px-4 py-3 ${
                    on ? 'border-2 border-accent bg-accentBody' : 'border-2 border-transparent bg-surface1'
                  }`}>
                  <Radio checked={on} />
                  <View className="flex-1 gap-1">
                    <Text className="font-sans-medium text-lg text-text1">{m.title}</Text>
                    <Text className="font-sans text-[13px] text-text3">{m.desc}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {usesBack && (
          <View className="gap-3">
            <SectionTitle right={<Text className="font-sans text-[13px] text-text3">{HINTS[tapLevel]}</Text>}>
              뒷면 탭 민감도
            </SectionTitle>
            <View className="gap-3 px-5">
              <Segmented items={LEVELS} value={String(tapLevel)} onChange={(v) => set({ tapLevel: Number(v) })} />
              <Text className="font-sans text-[13px] text-text3">두꺼운 케이스를 써서 잘 안 되면 &apos;약하게&apos;를 골라 주세요.</Text>
              <View className="mt-2 flex-row items-center gap-4 rounded-xl bg-surface1 p-5">
                <View className="size-14 items-center justify-center">
                  <Ripple delay={0} />
                  <Ripple delay={700} />
                  <Image source={require('@/assets/icons/phone-tap.svg')} style={{ width: 32, height: 32 }} />
                </View>
                <View className="flex-1 gap-1">
                  <Text className="font-sans-medium text-lg text-text1">
                    {hits > 0 ? `인식했어요 · ${hits}번` : '지금 폰 뒷면을 쳐 보세요'}
                  </Text>
                  <Text className="font-sans text-[13px] text-text3">인식되면 짧게 진동이 울려요</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Ripple({ delay }: { delay: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration: 1400 }), -1)));
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({ opacity: (1 - t.get()) * 0.6, transform: [{ scale: 0.5 + t.get() * 0.6 }] }));
  return (
    <Animated.View
      style={[{ position: 'absolute', width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: '#2D62FF' }, style]}
    />
  );
}
