import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EditedPhoto } from '@/components/edited-photo';
import { CATEGORY_BG, CATEGORY_LABEL, type PartCategory } from '@/components/part-chip';
import { PhotoStrip } from '@/components/photo-strip';
import { ScreenHeader } from '@/components/screen-header';
import { SearchField } from '@/components/search-field';
import { Sheet, SheetTextButton } from '@/components/sheet';
import { TagBubble } from '@/components/tag-bubble';
import { useUpload } from '@/components/upload-store';
import { useHaptic } from '@/components/use-haptic';
import { PART_CATALOG, type Part } from '@/data/mock';

const PHOTO_W = 300;
const PHOTO_H = 400;
const CATEGORIES: PartCategory[] = ['ext', 'int', 'pwr', 'und'];

// 디자인 "올리기 4 부품 태그"
export default function UploadTag() {
  const { photos, update } = useUpload();
  const haptic = useHaptic();
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const photo = photos[index];
  if (!photo) return null;

  const tags = photo.tags ?? [];
  const total = photos.reduce((n, p) => n + (p.tags?.length ?? 0), 0);

  const add = (part: Part) => {
    if (!spot) return;
    haptic();
    // 같은 부품을 다시 고르면 위치만 옮김
    update(photo.id, { tags: [...tags.filter((t) => t.part.id !== part.id), { part, ...spot }] });
  };

  return (
    <View className="flex-1 bg-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        <View className="pt-2">
          <ScreenHeader title="부품 태그" onNext={() => router.push('/upload/details')} />
        </View>
        <ScrollView contentContainerClassName="gap-4 pb-14 pt-5">
          <Pressable
            onPress={(e) => setSpot({ x: e.nativeEvent.locationX / PHOTO_W, y: e.nativeEvent.locationY / PHOTO_H })}
            accessibilityLabel="사진을 눌러 부품 추가"
            className="self-center"
            style={{ width: PHOTO_W, height: PHOTO_H }}>
            <View pointerEvents="none">
              <EditedPhoto photo={photo} width={PHOTO_W} radius={8} />
              {tags.map((t) => (
                <TagBubble key={t.part.id} tag={t} frameW={PHOTO_W} frameH={PHOTO_H} />
              ))}
              {spot && (
                <View
                  className="absolute size-11 items-center justify-center rounded-full bg-accent"
                  style={{
                    left: spot.x * PHOTO_W - 22,
                    top: spot.y * PHOTO_H - 22,
                    boxShadow: '0px 0px 0px 6px rgba(45, 98, 255, 0.28)',
                  }}>
                  <Image source={require('@/assets/icons/plus-20.svg')} style={{ width: 20, height: 20 }} tintColor="#FFFFFF" />
                </View>
              )}
            </View>
          </Pressable>
          <PhotoStrip photos={photos} index={index} onSelect={setIndex} edited />
          <Text className="px-5 font-sans text-[15px] leading-[22px] text-text3">
            부품이 있는 곳을 누르면 태그를 달 수 있어요. 사진마다 따로 달아요.
          </Text>
          <View className="gap-1 px-5">
            <View className="flex-row items-end justify-between pb-1">
              <Text className="font-sans-medium text-lg text-text1">이 사진의 부품</Text>
              <Text className="font-sans text-[13px] text-text3">전체 태그 {total}개</Text>
            </View>
            {tags.length === 0 && (
              <View className="h-24 items-center justify-center rounded-xl bg-surface1">
                <Text className="font-sans text-[15px] text-text3">이 사진엔 아직 태그가 없어요</Text>
              </View>
            )}
            {tags.map(({ part }, i) => (
              <View key={part.id}>
                {i > 0 && <View className="h-px bg-surface3" />}
                <View className="min-h-[56px] flex-row items-center gap-3">
                  <View className={`size-2.5 rounded-[3px] ${CATEGORY_BG[part.category]}`} />
                  <View className="flex-1 gap-0.5">
                    <Text className="font-sans-semibold text-[15px] text-text1">{part.name}</Text>
                    <Text className="font-sans text-[13px] text-text3">{partMeta(part)}</Text>
                  </View>
                  <Pressable
                    hitSlop={12}
                    accessibilityLabel={`${part.name} 빼기`}
                    onPress={() => update(photo.id, { tags: tags.filter((t) => t.part.id !== part.id) })}>
                    <Image source={require('@/assets/icons/x-24.svg')} style={{ width: 24, height: 24 }} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
      {spot && <PartSheet onClose={() => setSpot(null)} onPick={add} />}
    </View>
  );
}

const partMeta = (p: Part) => [CATEGORY_LABEL[p.category], p.kind].filter(Boolean).join(' · ');

// 디자인 "올리기 4-1 부품 검색 시트"
function PartSheet({ onClose, onPick }: { onClose: () => void; onPick: (p: Part) => void }) {
  const [category, setCategory] = useState<PartCategory>('und');
  const [query, setQuery] = useState('');
  const name = query.trim();
  const q = name.toLowerCase();
  // TODO: 부품 검색 API. 검색어가 있으면 분류와 상관없이 찾음
  const results = PART_CATALOG.filter((p) => (q ? p.name.toLowerCase().includes(q) : p.category === category));
  const known = PART_CATALOG.some((p) => p.name.toLowerCase() === q);

  return (
    <Sheet title="부품 추가" onClose={onClose} right={(close) => <SheetTextButton label="취소" onPress={() => close()} />}>
      {(close) => {
        const pick = (p: Part) => {
          onPick(p);
          close();
        };
        return (
          <View className="shrink gap-3">
            <View className="flex-row gap-1.5">
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: c === category }}
                  className={`h-10 flex-1 items-center justify-center rounded-xl ${c === category ? CATEGORY_BG[c] : 'bg-bg'}`}>
                  <Text className={`text-[13px] ${c === category ? 'font-sans-semibold text-text1' : 'font-sans text-text3'}`}>
                    {CATEGORY_LABEL[c]}
                  </Text>
                </Pressable>
              ))}
            </View>
            <SearchField value={query} onChangeText={setQuery} placeholder="부품·브랜드 검색" maxLength={40} />
            <ScrollView className="h-64 shrink" keyboardShouldPersistTaps="handled">
              {name !== '' && !known && (
                <Pressable
                  onPress={() => pick({ id: `custom-${category}-${q}`, name, category })}
                  className="my-2 min-h-[52px] items-center justify-center rounded-xl border border-dashed border-lineStrong px-4 active:opacity-80">
                  <Text className="text-center font-sans text-[15px] text-text2">
                    <Text className="font-sans-semibold text-text1">{name}</Text> 새 {CATEGORY_LABEL[category]} 부품으로 추가
                  </Text>
                </Pressable>
              )}
              {results.map((p, i) => (
                <View key={p.id}>
                  {i > 0 && <View className="h-px bg-surface4" />}
                  <Pressable onPress={() => pick(p)} className="min-h-[60px] justify-center gap-0.5 active:opacity-70">
                    <Text className="font-sans-semibold text-[15px] text-text1">{p.name}</Text>
                    <Text className="font-sans text-[13px] text-text3">{partMeta(p)}</Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        );
      }}
    </Sheet>
  );
}
