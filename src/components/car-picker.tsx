import { Image } from 'expo-image';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Chips } from '@/components/chips';
import { SearchField } from '@/components/search-field';
import { PillButton } from '@/components/menu';
import type { Car } from '@/data/mock';
import { errorText } from '@/lib/api';
import { useCarModels } from '@/lib/queries';

export function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <View
      className={`size-5 items-center justify-center rounded-[10px] border-2 ${
        checked ? 'border-accent bg-accent' : 'border-lineStrong bg-surface1'
      }`}>
      <Image
        source={checked ? require('@/assets/icons/check-on.svg') : require('@/assets/icons/check-off.svg')}
        style={{ width: 12, height: 12 }}
      />
    </View>
  );
}

/** 차종 검색 + 브랜드 칩 + 2열 카드. 온보딩(여러 대)과 업로드(한 대)에서 함께 씀 */
export function CarPicker({
  isSelected,
  onPress,
  role = 'checkbox',
}: {
  isSelected: (car: Car) => boolean;
  onPress: (car: Car) => void;
  role?: 'checkbox' | 'radio';
}) {
  const [brand, setBrand] = useState('전체');
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const { data: models = [], isLoading, error, refetch } = useCarModels();
  const brands = ['전체', ...new Set(models.map((c) => c.brand))];
  const cars = models.filter((c) => (brand === '전체' || c.brand === brand) && c.name.toLowerCase().includes(q));

  return (
    <View className="gap-6">
      <View className="gap-4">
        <View className="px-5">
          <SearchField value={query} onChangeText={setQuery} placeholder="차종 이름으로 찾기" />
        </View>
        <Chips items={brands} value={brand} onChange={setBrand} />
      </View>
      {isLoading && <ActivityIndicator color="#969CA8" />}
      {error && (
        <View className="items-center gap-3 px-5">
          <Text className="font-sans text-[15px] text-text3">{errorText(error)}</Text>
          <PillButton label="다시 시도" onPress={() => refetch()} />
        </View>
      )}
      {cars.length === 0 && !isLoading && !error && (
        <Text className="px-5 text-center font-sans text-[15px] text-text3">찾는 차종이 없어요</Text>
      )}
      <View className="flex-row flex-wrap gap-2 px-5">
        {cars.map((car) => {
          const selected = isSelected(car);
          return (
            <Pressable
              key={car.id}
              onPress={() => onPress(car)}
              accessibilityRole={role}
              accessibilityState={{ checked: selected }}
              className={`h-20 basis-[48%] flex-grow flex-row items-center justify-between overflow-hidden rounded-lg px-4 py-2 ${
                selected ? 'border-2 border-accent bg-accentBody' : 'bg-surface2'
              }`}>
              <View className="gap-1">
                <Text className="font-sans text-[15px] text-textBody">{car.brand}</Text>
                <Text className="font-sans-medium text-lg text-text1">{car.name}</Text>
              </View>
              <View className="h-[43px]">
                <CheckCircle checked={selected} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
