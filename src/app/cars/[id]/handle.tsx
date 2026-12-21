import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { HandleField, handleError, takenHandles } from '@/components/car-form';
import { ScreenHeader } from '@/components/screen-header';
import { toast } from '@/components/toast';

export default function CarHandle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cars, set } = useApp();
  const [handle, setHandle] = useState(id);
  const taken = takenHandles(cars).filter((h) => h !== id);
  const ready = handle !== id && !!handle && !handleError(handle, taken);

  const save = () => {
    // TODO: 14일 제한은 서버에서 확인
    set((s) => ({
      cars: s.cars.map((c) => (c.id === id ? { ...c, id: handle } : c)),
      posts: s.posts.map((p) => (p.carId === id ? { ...p, carId: handle } : p)),
    }));
    // 이전 ID 로 열려 있던 화면들을 닫고 마이로
    router.dismissTo('/my');
    toast.success(`@${handle}(으)로 바꿨어요`);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="차량 ID" onNext={save} nextLabel="저장" nextEnabled={ready} />
      </View>
      <ScrollView contentContainerClassName="px-5 pt-6" keyboardShouldPersistTaps="handled">
        <HandleField value={handle} onChange={setHandle} taken={taken} />
      </ScrollView>
    </SafeAreaView>
  );
}
