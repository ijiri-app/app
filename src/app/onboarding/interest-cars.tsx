import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { BackButton } from '@/components/back-button';
import { CarPicker } from '@/components/car-picker';
import { Cta } from '@/components/cta';

// Figma "02 Interest / *"
export default function OnboardingInterestCars() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const { set } = useApp();

  const toggle = (name: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const goFeed = () => router.replace('/feed');
  const save = () => {
    set({ interestCars: [...selected] });
    goFeed();
  };

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <View className="px-5 pt-2">
        <BackButton />
      </View>

      <ScrollView className="flex-1" contentContainerClassName="gap-3 pb-6 pt-[23px]" keyboardShouldPersistTaps="handled">
        <View className="gap-4 px-5">
          <Text className="font-sans-semibold text-2xl text-text1">어떤 차가 궁금하세요?</Text>
          <Text className="font-sans text-[15px] text-text2">
            여러 대 골라도 돼요. 나중에 언제든 바꿀 수 있어요.
          </Text>
        </View>
        <CarPicker isSelected={(c) => selected.has(c.name)} onPress={(c) => toggle(c.name)} />
      </ScrollView>

      <View className="items-center gap-6 px-5 pt-2">
        <Cta
          enabled={selected.size > 0}
          label={selected.size > 0 ? `${selected.size}대 구경하러 가기` : '차종을 골라주세요'}
          onPress={save}
        />
        <Pressable onPress={goFeed} hitSlop={8}>
          <Text className="font-sans text-[15px] text-text2">건너뛰기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
