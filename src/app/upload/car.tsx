import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CarPicker } from '@/components/car-picker';
import { Chips } from '@/components/chips';
import { UploadHeader } from '@/components/upload-header';
import { useUpload } from '@/components/upload-store';

const FIRST_YEAR = 1990;
const LAST_YEAR = new Date().getFullYear() + 1;
const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => String(LAST_YEAR - i));

// Figma 시안 없음 — "02 Interest" 카드와 업로드 헤더 스타일을 따름
export default function UploadCar() {
  const { draft, setDraft } = useUpload();

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <View className="pt-2">
        <UploadHeader
          title="차량 선택"
          onNext={() => router.push('/upload/tag')}
          nextEnabled={!!draft.car && !!draft.year}
        />
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-6 pb-10 pt-5" keyboardShouldPersistTaps="handled">
        <CarPicker
          role="radio"
          isSelected={(c) => draft.car?.id === c.id}
          onPress={(car) => setDraft(car.id === draft.car?.id ? {} : { car, year: '' })}
        />
      </ScrollView>
      {/* 카드가 밀리지 않도록 연식은 하단에 고정 */}
      {draft.car && (
        <View className="gap-3 border-t border-surface3 pt-4">
          <View className="flex-row items-end justify-between px-5">
            <Text className="font-sans-medium text-lg text-text1">{draft.car.name} 연식</Text>
            <Text className="font-sans text-[15px] text-text3">{draft.year ? `${draft.year}년식` : '골라주세요'}</Text>
          </View>
          <Chips items={YEARS} value={draft.year} onChange={(year) => setDraft({ year })} />
        </View>
      )}
    </SafeAreaView>
  );
}
