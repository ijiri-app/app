import { Image } from 'expo-image';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { Avatar } from '@/components/avatar';
import { BackButton } from '@/components/back-button';
import { Cta } from '@/components/cta';
import { EditedPhoto } from '@/components/edited-photo';
import { EmptyState, PillButton } from '@/components/menu';
import { CATEGORY_LABEL, PartChip, type PartCategory } from '@/components/part-chip';
import { PostGrid } from '@/components/post-grid';
import { useFeed, usePost } from '@/components/posts';
import { TagBubble } from '@/components/tag-bubble';
import { toast } from '@/components/toast';
import { useLike } from '@/components/use-actions';
import { useBackTap } from '@/components/use-back-tap';
import { useHaptic } from '@/components/use-haptic';
import { ApiError, errorText } from '@/lib/api';
import { useServerPost } from '@/lib/queries';

const CATEGORIES: PartCategory[] = ['ext', 'int', 'pwr', 'und'];

// Figma "08 Post Detail" + 기존 디자인 "게시물"의 사진 위 부품·안내·비슷한 레퍼런스
export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const local = usePost(id);
  const { memberId } = useApp();
  const { data, isLoading, error, refetch } = useServerPost(id, memberId);
  const post = local ?? data;
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { viewMode, tapLevel, coachSeen, set } = useApp();
  const { liked, toggle: toggleLike } = useLike(id);
  const feed = useFeed();
  const haptic = useHaptic();
  const [page, setPage] = useState(0);
  const [shown, setShown] = useState(false);

  const hasTags = !!post && post.media[page]?.tags.length > 0;
  const coach = !coachSeen && hasTags;
  const toggleTags = () => {
    if (!hasTags || coach) return;
    haptic();
    setShown((v) => !v);
  };
  useBackTap(viewMode !== 'photo' && hasTags && !coach, tapLevel, toggleTags);

  if (!post) {
    return (
      <View className="flex-1 bg-bg px-5" style={{ paddingTop: insets.top + 8 }}>
        <BackButton />
        {isLoading ? (
          <ActivityIndicator className="pt-32" color="#969CA8" />
        ) : error && !(error instanceof ApiError && error.code === 'NOT_FOUND') ? (
          <EmptyState title="게시물을 불러오지 못했어요" action={<PillButton label="다시 시도" onPress={() => refetch()} />}>
            {errorText(error)}
          </EmptyState>
        ) : (
          <EmptyState title="게시물을 찾을 수 없어요" />
        )}
      </View>
    );
  }

  // 직접 올린 사진은 3:4, 목업은 Figma 비율
  const imageHeight = post.mine ? (width * 4) / 3 : (width * 503) / 402;
  const similar = feed.filter((p) => p.car === post.car && p.id !== id).slice(0, 4);

  const more = () => {
    if (!post.mine) {
      router.push({ pathname: '/report', params: { postId: id, memberId: post.author.id } });
      return;
    }
    Alert.alert('내 게시물', undefined, [
      { text: '수정', onPress: () => router.push({ pathname: '/posts/[id]/edit', params: { id } }) },
      {
        text: '지우기',
        style: 'destructive',
        onPress: () => {
          router.back();
          set((s) => ({ posts: s.posts.filter((p) => p.id !== id), likes: s.likes.filter((l) => l !== id) }));
          toast.success('게시물을 지웠어요');
        },
      },
      { text: '취소', style: 'cancel' },
    ]);
  };

  return (
    <View className="flex-1 bg-bg">
      <ScrollView contentContainerClassName="gap-3" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const next = Math.round(e.nativeEvent.contentOffset.x / width);
            if (next !== page) setShown(false);
            setPage(next);
          }}>
          {post.media.map((m, i) => (
            <Pressable
              key={i}
              onPress={viewMode === 'back' ? undefined : toggleTags}
              accessibilityLabel={`사진 ${i + 1}${m.tags.length > 0 ? `, 부품 ${m.tags.length}개` : ''}`}
              style={{ width, height: imageHeight }}>
              {typeof m.image !== 'object' ? (
                <Image source={m.image} contentFit="cover" style={{ width, height: imageHeight }} />
              ) : (
                <EditedPhoto photo={m.image} width={width} />
              )}
              {shown &&
                i === page &&
                m.tags.map((t, n) => (
                  <Animated.View
                    key={t.part.id}
                    pointerEvents="box-none"
                    entering={FadeInDown.duration(220).delay(n * 50)}
                    exiting={FadeOut.duration(120)}
                    style={{ position: 'absolute', inset: 0 }}>
                    <TagBubble
                      tag={t}
                      frameW={width}
                      frameH={imageHeight}
                      onPress={() => router.push({ pathname: '/parts/[id]', params: { id: t.part.id } })}
                    />
                  </Animated.View>
                ))}
            </Pressable>
          ))}
        </ScrollView>

        <View className="flex-row items-center justify-center gap-1.5 px-5">
          {post.media.map((_, i) => (
            <View key={i} className={`h-1.5 rounded ${i === page ? 'w-6 bg-accent' : 'w-1.5 bg-muted'}`} />
          ))}
        </View>

        <View className="flex-row items-end justify-between px-5">
          <Link href={{ pathname: '/members/[id]', params: { id: post.author.id } }} asChild>
            <Pressable className="flex-row items-center gap-2.5">
              <Avatar source={post.author.avatar} size={36} />
              <View className="h-9 justify-between">
                <Text className="font-sans-semibold text-[15px] text-text1">{post.author.nickname}</Text>
                <Text className="font-sans text-[13px] text-text3">
                  {post.car} · {post.year} · {post.style}
                </Text>
              </View>
            </Pressable>
          </Link>
          <View className="flex-row items-center gap-0.5">
            {post.daysAgo > 0 && <Text className="font-mono text-[11px] text-text3">{post.daysAgo}</Text>}
            <Text className="font-sans text-[13px] text-text3">{post.daysAgo > 0 ? '일전' : '방금'}</Text>
          </View>
        </View>

        <View className="gap-4 px-5">
          {post.title !== '' && <Text className="font-sans-semibold text-2xl text-text1">{post.title}</Text>}
          {(post.body !== '' || post.tags.length > 0) && (
            <Text className="font-sans text-[15px] text-textBody">
              {post.body}
              {post.body !== '' && post.tags.length > 0 && '\n'}
              <Text className="text-accent">{post.tags.map((t) => `#${t}`).join(' ')}</Text>
            </Text>
          )}
        </View>

        {post.likes !== null && (
          <View className="flex-row gap-2 px-5">
            <Pressable
              onPress={toggleLike}
              accessibilityLabel="좋아요"
              accessibilityState={{ selected: liked }}
              className="h-8 flex-row items-center gap-2 rounded-2xl bg-surface2 px-[15px]">
              <Image
                source={require('@/assets/icons/heart.svg')}
                style={{ width: 16, height: 16 }}
                tintColor={liked ? '#2D62FF' : undefined}
              />
              <Text className="font-mono text-[13px] text-text1">{post.likes + (liked ? 1 : 0)}</Text>
            </Pressable>
            {/* TODO: 댓글 */}
            <Pressable
              accessibilityLabel="댓글"
              onPress={() => toast.info('댓글은 준비 중이에요')}
              className="h-8 flex-row items-center gap-2 rounded-2xl bg-surface2 px-[15px]">
              <Image source={require('@/assets/icons/message.svg')} style={{ width: 16, height: 16 }} />
              <Text className="font-mono text-[13px] text-text1">{post.comments}</Text>
            </Pressable>
          </View>
        )}

        {post.parts.length > 0 && (
          <>
            <View className="h-2 bg-bgDeep" />
            <View className="flex-row items-end justify-between px-5">
              <Text className="font-sans-semibold text-2xl text-text1">튜닝 목록</Text>
              <View className="flex-row items-center gap-0.5">
                <Text className="font-mono text-[11px] text-text3">{post.partCount}</Text>
                <Text className="font-sans text-[13px] text-text3">개</Text>
              </View>
            </View>
          </>
        )}

        {CATEGORIES.map((cat) => {
          const parts = post.parts.filter((p) => p.category === cat);
          if (parts.length === 0) return null;
          return (
            <View key={cat} className="gap-2 px-5">
              <View className="flex-row items-end gap-2">
                <Text className="font-sans-medium text-lg text-text1">{CATEGORY_LABEL[cat]}</Text>
                <Text className="font-mono text-[13px] text-text3">{parts.length}</Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {parts.map((p) => (
                  <PartChip key={p.id} id={p.id} name={p.name} category={p.category} />
                ))}
              </View>
            </View>
          );
        })}

        {similar.length > 0 && (
          <>
            <View className="mt-3 h-2 bg-bgDeep" />
            <View className="gap-1 px-5 pb-1">
              <Text className="font-sans-semibold text-2xl text-text1">비슷한 레퍼런스</Text>
              <Text className="font-sans text-[15px] text-text3">다른 {post.car}도 구경해 보세요</Text>
            </View>
            <PostGrid posts={similar} />
          </>
        )}
      </ScrollView>

      <View className="absolute left-5" style={{ top: insets.top + 6 }}>
        <BackButton />
      </View>
      <Pressable
        onPress={more}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="더보기"
        className="absolute right-5 size-8 items-center justify-center"
        style={{ top: insets.top + 6 }}>
        <Image source={require('@/assets/icons/more.svg')} style={{ width: 28, height: 28 }} />
      </Pressable>

      {coach && <Coach mode={viewMode} onDone={() => set({ coachSeen: true })} />}
    </View>
  );
}

// 부품 띄우는 방법을 처음 한 번 안내
function Coach({ mode, onDone }: { mode: 'back' | 'photo' | 'both'; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(5,6,8,0.85)' }}
      accessibilityViewIsModal>
      <View className="flex-1 items-center justify-center gap-8 px-8" style={{ paddingBottom: insets.bottom }}>
        <Image source={require('@/assets/icons/phone-tap.svg')} style={{ width: 96, height: 96 }} />
        <View className="items-center gap-2.5">
          <Text className="font-sans-semibold text-2xl text-text1">
            {mode === 'photo' ? '사진을 눌러 보세요' : '폰 뒷면을 툭 쳐 보세요'}
          </Text>
          <Text className="text-center font-sans text-[15px] leading-[22px] text-text2">
            오너가 단 부품이 사진 위로 튀어나와요{mode === 'both' && '\n사진을 눌러도 돼요'}
          </Text>
        </View>
        <View className="w-full items-center gap-5">
          <Cta label="알겠어요" onPress={onDone} />
          <Pressable
            hitSlop={12}
            onPress={() => {
              onDone();
              router.push('/settings/view-mode');
            }}>
            <Text className="font-sans text-[15px] text-text2">방식 바꾸기</Text>
          </Pressable>
        </View>
      </View>
    </Animated.View>
  );
}
