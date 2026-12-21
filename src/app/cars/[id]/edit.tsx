import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, Text, View } from 'react-native';

import { useApp } from '@/components/app-store';
import { CarForm } from '@/components/car-form';
import { MenuRow } from '@/components/menu';
import { toast } from '@/components/toast';

export default function CarEdit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cars, posts, set } = useApp();
  const car = cars.find((c) => c.id === id);
  if (!car) return null;

  const remove = () => {
    if (posts.some((p) => p.carId === car.id)) {
      toast.error('이 차로 올린 게시물이 있어서 지울 수 없어요');
      return;
    }
    Alert.alert('차고에서 지울까요?', `@${car.id}`, [
      { text: '취소', style: 'cancel' },
      {
        text: '지우기',
        style: 'destructive',
        onPress: () => {
          set((s) => ({ cars: s.cars.filter((c) => c.id !== car.id) }));
          router.dismissTo('/my');
          toast.success('차고에서 지웠어요');
        },
      },
    ]);
  };

  return (
    <CarForm
      title="차 정보 수정"
      submitLabel="저장"
      initial={car}
      onSubmit={(d) => {
        set((s) => ({
          cars: s.cars.map((c) => (c.id === car.id ? { ...c, ...d } : c)),
          posts: s.posts.map((p) => (p.carId === car.id ? { ...p, car: d.name, year: d.year } : p)),
        }));
        router.back();
        toast.success('차 정보를 저장했어요');
      }}
      footer={
        <View className="gap-6">
          <View className="rounded-xl bg-surface1 px-4">
            <MenuRow
              label="차량 ID 바꾸기"
              value={`@${car.id}`}
              onPress={() => router.push({ pathname: '/cars/[id]/handle', params: { id: car.id } })}
            />
          </View>
          <Pressable hitSlop={8} onPress={remove} className="self-start">
            <Text className="font-sans text-[15px] text-dangerText">차고에서 지우기</Text>
          </Pressable>
        </View>
      }
    />
  );
}
