import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useApp } from '@/components/app-store';
import { CarPicker } from '@/components/car-picker';
import { PillButton } from '@/components/menu';
import { Sheet, SheetTextButton } from '@/components/sheet';
import { toast } from '@/components/toast';
import { errorText } from '@/lib/api';
import { pushInterestCars, queryClient, useCarModels } from '@/lib/queries';

// 디자인 "관심 차종 편집"
export default function InterestCars() {
  const { interestCars, memberId, set } = useApp();
  const [searching, setSearching] = useState(false);
  const [before] = useState(interestCars);
  const { data: models = [] } = useCarModels();

  const remove = (name: string) => set((s) => ({ interestCars: s.interestCars.filter((n) => n !== name) }));
  const add = (name: string) => set((s) => ({ interestCars: [...s.interestCars.filter((n) => n !== name), name] }));
  // TODO: 최근에 많이 본 차종으로
  const suggest = models.filter((c) => !interestCars.includes(c.name)).slice(0, 2);

  return (
    <Sheet
      title={searching ? '차종 추가' : '관심 차종'}
      onClose={() => {
        router.back();
        if (memberId && before.join() !== interestCars.join()) {
          pushInterestCars(interestCars).then(
            () => queryClient.invalidateQueries({ queryKey: ['feed'] }),
            (e) => {
              // 서버와 달라지지 않게 되돌림
              set({ interestCars: before });
              toast.error(errorText(e));
            },
          );
        }
      }}
      right={(close) => (
        <SheetTextButton label="완료" onPress={() => (searching ? setSearching(false) : close())} />
      )}>
      {() =>
        searching ? (
          <ScrollView className="-mx-5 h-[480px]" contentContainerClassName="pb-4" keyboardShouldPersistTaps="handled">
            <CarPicker
              isSelected={(c) => interestCars.includes(c.name)}
              onPress={(c) => (interestCars.includes(c.name) ? remove(c.name) : add(c.name))}
            />
          </ScrollView>
        ) : (
          <ScrollView className="shrink" contentContainerClassName="gap-6">
            <View>
              <Text className="pb-2 font-sans text-[15px] text-text3">
                순서대로 피드 위 탭에 보여요. 빼도 위시리스트는 그대로 남아요.
              </Text>
              {interestCars.map((name, i) => (
                <View key={name}>
                  {i > 0 && <View className="h-px bg-surface4" />}
                  <CarRow name={name}>
                    <Pressable hitSlop={12} accessibilityLabel={`${name} 빼기`} onPress={() => remove(name)}>
                      <Image source={require('@/assets/icons/x-24.svg')} style={{ width: 24, height: 24 }} />
                    </Pressable>
                  </CarRow>
                </View>
              ))}
              {interestCars.length === 0 && (
                <Text className="py-4 font-sans text-[15px] text-text3">고른 차종이 없어요. 피드에는 전체 글이 보여요.</Text>
              )}
            </View>
            {suggest.length > 0 && (
              <View>
                <Text className="pb-1 font-sans-medium text-lg text-text1">이런 차는 어때요</Text>
                {suggest.map((c) => (
                  <CarRow key={c.id} name={c.name}>
                    <PillButton label="추가" onPress={() => add(c.name)} />
                  </CarRow>
                ))}
              </View>
            )}
            <Pressable
              onPress={() => setSearching(true)}
              className="h-[52px] flex-row items-center justify-center gap-2 rounded-xl border border-lineStrong active:opacity-80">
              <Image source={require('@/assets/icons/search.svg')} style={{ width: 20, height: 20 }} />
              <Text className="font-sans-semibold text-[15px] text-text1">차종 검색해서 추가</Text>
            </Pressable>
          </ScrollView>
        )
      }
    </Sheet>
  );
}

function CarRow({ name, children }: { name: string; children: React.ReactNode }) {
  const { data: models } = useCarModels();
  const brand = models?.find((c) => c.name === name)?.brand;
  return (
    <View className="h-[60px] flex-row items-center justify-between">
      <View className="gap-0.5">
        <Text className="font-sans-medium text-lg text-text1">{name}</Text>
        {brand && <Text className="font-sans text-[13px] text-text3">{brand}</Text>}
      </View>
      {children}
    </View>
  );
}
