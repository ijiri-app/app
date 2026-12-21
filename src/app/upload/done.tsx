import { makeImageFromView } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import { router, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Cta } from '@/components/cta';
import { EditedPhoto } from '@/components/edited-photo';
import { Segmented } from '@/components/menu';
import { usePost } from '@/components/posts';
import { useApp } from '@/components/app-store';
import { TagBubble } from '@/components/tag-bubble';
import { toast } from '@/components/toast';

type Size = 'story' | 'feed';
// 토스트가 아래 버튼을 가리지 않게
const LIFT = { lift: 92 };
const RATIO: Record<Size, number> = { story: 16 / 9, feed: 4 / 3 };

// 디자인 "내 빌드 카드 공유"
export default function UploadDone() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = usePost(id);
  const carId = useApp().posts.find((p) => p.id === id)?.carId;
  const { height } = useWindowDimensions();
  const cardRef = useRef<View>(null);
  const [size, setSize] = useState<Size>('story');
  const [busy, setBusy] = useState(false);

  const cover = post?.media[0];
  // 화면에 남는 높이에 맞춤
  const cardH = Math.min(height - 420, size === 'story' ? 480 : 440);
  const cardW = cardH / RATIO[size];

  const capture = async () => {
    const image = await makeImageFromView(cardRef);
    if (!image) throw new Error('capture failed');
    const file = new File(Paths.cache, `ijiri-${id}-${size}.png`);
    if (file.exists) file.delete();
    file.create();
    file.write(image.encodeToBytes());
    return file.uri;
  };

  const run = async (job: (uri: string) => Promise<void>, failed: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await job(await capture());
    } catch {
      toast.error(failed, LIFT);
    } finally {
      setBusy(false);
    }
  };

  const share = () => run((uri) => Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' }), '공유하지 못했어요. 다시 해 주세요');
  const save = () =>
    run(async (uri) => {
      const { granted } = await requestPermissionsAsync(true);
      if (!granted) {
        toast.error('설정에서 사진 저장을 허용해 주세요', LIFT);
        return;
      }
      await Asset.create(uri);
      toast.success('사진 보관함에 저장했어요', LIFT);
    }, '저장하지 못했어요. 다시 해 주세요');

  if (!post || !cover || typeof cover.image !== 'object') return null;

  // 카드 안쪽 여백(12)과 아래 글자 영역(56)을 뺀 사진 칸
  const boxW = cardW - 24;
  const boxH = cardH - 24 - 56;
  const photoW = Math.max(boxW, (boxH * 3) / 4);
  const photoH = (photoW * 4) / 3;

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <View className="gap-4 px-5 pt-3">
        <View className="gap-2">
          <Text className="font-sans-semibold text-2xl text-text1">게시물을 올렸어요</Text>
          <Text className="font-sans text-[15px] text-text3">내 빌드 카드로 자랑해 보세요</Text>
        </View>
        <Segmented
          items={[
            { value: 'story', label: '스토리 9:16' },
            { value: 'feed', label: '피드 3:4' },
          ]}
          value={size}
          onChange={setSize}
        />
      </View>

      <View className="flex-1 items-center justify-center">
        <View ref={cardRef} collapsable={false} className="bg-bgDeep p-3" style={{ width: cardW, height: cardH }}>
          <View className="items-center justify-center overflow-hidden rounded-lg" style={{ width: boxW, height: boxH }}>
            <View style={{ width: photoW, height: photoH }}>
              <EditedPhoto photo={cover.image} width={photoW} />
            </View>
            {cover.tags.slice(0, 3).map((t) => (
              <TagBubble
                key={t.part.id}
                // 사진이 칸보다 커서 잘린 만큼 위치 보정
                tag={{
                  ...t,
                  x: (t.x * photoW - (photoW - boxW) / 2) / boxW,
                  y: (t.y * photoH - (photoH - boxH) / 2) / boxH,
                }}
                frameW={boxW}
                frameH={boxH}
              />
            ))}
          </View>
          <View className="flex-1 flex-row items-end justify-between gap-2">
            <View className="shrink gap-0.5">
              <Text className="font-sans-semibold text-[15px] text-text1" numberOfLines={1}>
                {post.car} · {post.year}
              </Text>
              <Text className="font-sans text-[11px] text-text3">
                {post.style} · 튜닝 {post.partCount}개
              </Text>
            </View>
            <View className="items-end gap-0.5">
              <Text className="font-logo text-[15px] text-text1">IJIRI</Text>
              <Text className="font-mono text-[9px] text-text3" numberOfLines={1}>
                @{carId}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View className="items-center gap-3 px-5">
        <Cta label="카드 공유하기" enabled={!busy} onPress={share} />
        <Pressable
          onPress={save}
          disabled={busy}
          accessibilityRole="button"
          className="h-[52px] w-full items-center justify-center rounded-xl border border-lineStrong active:opacity-80">
          <Text className="font-sans-semibold text-xl text-text1">이미지 저장</Text>
        </Pressable>
        <Pressable hitSlop={8} className="pt-2" onPress={() => router.dismissTo('/feed')}>
          <Text className="font-sans text-[15px] text-text2">피드로 가기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
