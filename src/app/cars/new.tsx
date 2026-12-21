import { router } from 'expo-router';

import { ME, useApp } from '@/components/app-store';
import { CarForm, takenHandles } from '@/components/car-form';
import { toast } from '@/components/toast';

// 디자인 "내 차 등록"
export default function CarNew() {
  const { cars, set } = useApp();
  return (
    <CarForm
      title="내 차 등록"
      submitLabel="등록하기"
      taken={takenHandles(cars)}
      onSubmit={(d) => {
        // TODO: 차량 등록 API
        set((s) => ({ cars: [...s.cars, { ...d, ownerId: ME }] }));
        router.back();
        toast.success('내 차를 등록했어요', {
          action: { label: '보기', onPress: () => router.push({ pathname: '/cars/[id]', params: { id: d.id } }) },
        });
      }}
    />
  );
}
