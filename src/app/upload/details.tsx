import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { ChevronRight, Radio } from '@/components/menu';
import { PhotoStrip } from '@/components/photo-strip';
import { PostFields, postTextReady } from '@/components/post-fields';
import { ScreenHeader } from '@/components/screen-header';
import { Sheet } from '@/components/sheet';
import { parseTags, useUpload } from '@/components/upload-store';

// 디자인 "올리기 5 차·빌드 방향·이야기"
export default function UploadDetails() {
  const { cars, set } = useApp();
  const { photos, draft, setDraft } = useUpload();
  const [picking, setPicking] = useState(false);

  // 고르지 않았으면 지금 타는 차 (방금 등록한 차가 있으면 그 차)
  const car = cars.find((c) => c.id === draft.carId) ?? cars.findLast((c) => c.owned) ?? cars.at(-1);
  const tagCount = photos.reduce((n, p) => n + (p.tags?.length ?? 0), 0);

  const submit = () => {
    if (!car) return;
    const id = `my-${Date.now()}`;
    // TODO: 게시글 등록 API (사진은 EditedPhoto 결과를 이미지로 만들어 올려야 함. 원본에는 번호판이 그대로 있음)
    set((s) => ({
      posts: [
        {
          id,
          carId: car.id,
          car: car.name,
          year: car.year,
          style: draft.style,
          title: draft.title.trim(),
          body: draft.body.trim(),
          tags: parseTags(draft.tags),
          photos,
        },
        ...s.posts,
      ],
    }));
    router.dismissAll();
    router.replace({ pathname: '/upload/done', params: { id } });
  };

  return (
    <View className="flex-1 bg-bg">
      <SafeAreaView edges={['top']} className="flex-1">
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="pt-2">
            <ScreenHeader title="마지막 단계" onNext={submit} nextLabel="올리기" nextEnabled={!!car && postTextReady(draft)} />
          </View>
          <ScrollView className="flex-1" contentContainerClassName="gap-6 pb-14 pt-5" keyboardShouldPersistTaps="handled">
            <View className="gap-2">
              <PhotoStrip photos={photos} edited />
              <Text className="px-5 font-sans text-[15px] text-text3">
                사진 {photos.length}장 · 태그 {tagCount}개
              </Text>
            </View>
            <View className="gap-2 px-5">
              <Text className="font-sans text-[15px] text-text3">어떤 차인가요</Text>
              <Pressable
                onPress={() => (cars.length > 0 ? setPicking(true) : router.push('/cars/new'))}
                accessibilityRole="button"
                className="min-h-[60px] flex-row items-center gap-3 rounded-xl border border-lineStrong bg-surface2 px-3.5 py-2 active:opacity-80">
                <View className="flex-1 gap-0.5">
                  <Text className="font-sans-medium text-lg text-text1">{car ? `${car.name} · ${car.year}` : '내 차 등록하기'}</Text>
                  {car ? (
                    <Text className="font-mono text-[13px] text-text3">@{car.id}</Text>
                  ) : (
                    <Text className="font-sans text-[13px] text-text3">글을 올리려면 차를 먼저 등록해 주세요</Text>
                  )}
                </View>
                {car ? <Text className="font-sans text-[15px] text-text3">바꾸기</Text> : <ChevronRight />}
              </Pressable>
            </View>
            <PostFields value={draft} onChange={setDraft} />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {picking && (
        <Sheet title="어떤 차인가요" onClose={() => setPicking(false)}>
          {(close) => (
            <ScrollView className="shrink">
              {cars.map((c) => (
                <View key={c.id}>
                  <Pressable
                    onPress={() => {
                      setDraft({ carId: c.id });
                      close();
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: c.id === car?.id }}
                    className="min-h-[60px] flex-row items-center gap-3">
                    <Radio checked={c.id === car?.id} />
                    <View className="gap-0.5">
                      <Text className="font-sans-medium text-lg text-text1">
                        {c.name} · {c.year}
                      </Text>
                      <Text className="font-mono text-[13px] text-text3">@{c.id}</Text>
                    </View>
                  </Pressable>
                  <View className="h-px bg-surface4" />
                </View>
              ))}
              <Pressable onPress={() => close(() => router.push('/cars/new'))} className="min-h-[60px] flex-row items-center gap-3">
                <Image source={require('@/assets/icons/plus-20.svg')} style={{ width: 20, height: 20 }} />
                <Text className="font-sans-medium text-lg text-text1">다른 차 등록하기</Text>
              </Pressable>
            </ScrollView>
          )}
        </Sheet>
      )}
    </View>
  );
}
