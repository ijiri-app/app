import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { Chips } from '@/components/chips';
import { FeedCard } from '@/components/feed-card';
import { EmptyState, PillButton } from '@/components/menu';
import { useFeed } from '@/components/posts';
import { toast } from '@/components/toast';
import { UnderlineTabs } from '@/components/underline-tabs';
import { STYLE_TAGS } from '@/data/mock';
import { errorText } from '@/lib/api';
import { BUILD_STYLES, useServerFeed } from '@/lib/queries';

// Figma "07 Feed"
export default function Feed() {
  const { interestCars, memberId, posts: myPosts, requireLogin } = useApp();
  const local = useFeed();
  const [picked, setCar] = useState('전체');
  // 관심 차종에서 빼면 전체로
  const car = interestCars.includes(picked) ? picked : '전체';
  const [tag, setTag] = useState(STYLE_TAGS[0]);
  const style = (Object.keys(BUILD_STYLES) as (keyof typeof BUILD_STYLES)[]).find((k) => BUILD_STYLES[k] === tag);
  const server = useServerFeed({ car: car === '전체' ? undefined : car, style, interestCars, memberId });

  // 이 기기에서 올린 글(아직 서버로 안 감) + 서버 글. 개발 중 서버가 비어 있으면 예시 글도 보여 줌
  const examples = __DEV__ && server.isSuccess && server.posts.length === 0;
  const mine = local.filter((p) => {
    const post = myPosts.find((m) => m.id === p.id);
    return post ? !style || post.style === tag : examples && !style;
  });
  const posts = [...(car === '전체' ? mine : mine.filter((p) => p.car === car)), ...server.posts];
  const [pulling, setPulling] = useState(false);
  const refresh = async () => {
    setPulling(true);
    await server.refresh();
    setPulling(false);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-5 pt-2">
        <Pressable hitSlop={8} accessibilityLabel="올리기" onPress={() => requireLogin(() => router.push('/upload/pick'))}>
          <Image source={require('@/assets/icons/plus-32.svg')} style={{ width: 32, height: 32 }} />
        </Pressable>
        <Text className="font-logo text-[22px] text-text1">IJIRI</Text>
        {/* TODO: 알림 화면 */}
        <Pressable hitSlop={8} accessibilityLabel="알림" onPress={() => toast.info('알림은 준비 중이에요')}>
          <Image source={require('@/assets/icons/bell.svg')} style={{ width: 32, height: 32 }} />
        </Pressable>
      </View>

      <FlatList
        data={posts}
        keyExtractor={(p) => p.id}
        numColumns={2}
        columnWrapperClassName="gap-3 px-5"
        contentContainerClassName="gap-3 pb-32"
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={refresh} tintColor="#969CA8" />}
        onEndReached={() => {
          if (server.hasNextPage && !server.isFetchingNextPage) server.fetchNextPage();
        }}
        ListFooterComponent={server.isFetchingNextPage ? <ActivityIndicator className="py-4" color="#969CA8" /> : null}
        ListHeaderComponent={
          <View className="mt-[34px] gap-3 pb-1">
            <UnderlineTabs
              items={['전체', ...interestCars]}
              value={car}
              onChange={setCar}
              trailing={
                <Link href="/settings/interest-cars" asChild>
                  <Pressable className="justify-center p-2" accessibilityLabel="관심 차종 추가">
                    <Image source={require('@/assets/icons/plus-20.svg')} style={{ width: 20, height: 20 }} />
                  </Pressable>
                </Link>
              }
            />
            <Chips items={STYLE_TAGS} value={tag} onChange={setTag} />
            {examples && posts.length > 0 && (
              <Text className="px-5 font-sans text-[13px] text-text3">서버에 아직 글이 없어 예시를 보여 줘요 (개발용)</Text>
            )}
          </View>
        }
        ListEmptyComponent={
          server.error ? (
            <EmptyState title="피드를 불러오지 못했어요" action={<PillButton label="다시 시도" onPress={refresh} />}>
              {errorText(server.error)}
            </EmptyState>
          ) : server.isPending ? (
            <ActivityIndicator className="pt-32" color="#969CA8" />
          ) : (
            <EmptyState title="아직 게시물이 없어요">{car === '전체' ? '첫 게시물을 올려 보세요' : `첫 ${car} 게시물을 올려 보세요`}</EmptyState>
          )
        }
        renderItem={({ item }) => (
          <View className="flex-1">
            <FeedCard post={item} />
          </View>
        )}
      />
    </SafeAreaView>
  );
}
