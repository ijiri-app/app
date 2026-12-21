import { Image } from 'expo-image';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { EditedPhoto } from '@/components/edited-photo';
import type { UploadPhoto } from '@/components/upload-store';

// 하단 썸네일 스트립 (60×80, 선택 = accent 1.5px)
export function PhotoStrip({
  photos,
  index,
  onSelect,
  edited,
}: {
  photos: UploadPhoto[];
  index?: number;
  onSelect?: (i: number) => void;
  /** 자르기·번호판 적용본으로 보여 주고 태그 수를 표시 */
  edited?: boolean;
}) {
  return (
    <ScrollView horizontal className="w-full grow-0" showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-5 pt-1.5">
      {photos.map((p, i) => {
        const count = edited ? (p.tags?.length ?? 0) : 0;
        return (
          <Pressable
            key={p.id}
            onPress={() => onSelect?.(i)}
            disabled={!onSelect}
            accessibilityLabel={`사진 ${i + 1}${edited ? `, 태그 ${count}개` : ''}`}>
            {edited ? (
              <EditedPhoto photo={p} width={60} radius={4} />
            ) : (
              <Image source={{ uri: p.uri }} contentFit="cover" style={{ width: 60, height: 80, borderRadius: 4 }} />
            )}
            {i === index && <View pointerEvents="none" className="absolute inset-0 rounded border-[1.5px] border-accent" />}
            {count > 0 && (
              <View className="absolute -right-1.5 -top-1.5 h-5 min-w-5 items-center justify-center rounded-full border-2 border-bg bg-accent px-1">
                <Text className="font-mono text-[11px] text-onAccent">{count}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
