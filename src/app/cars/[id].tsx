import { Link, router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Share, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ME, useApp } from '@/components/app-store';
import { Avatar } from '@/components/avatar';
import { BackButton } from '@/components/back-button';
import { CarImage } from '@/components/car-card';
import { EmptyState, SectionTitle } from '@/components/menu';
import { PostGrid } from '@/components/post-grid';
import { uniqueParts, useFeed, useMember } from '@/components/posts';
import { GARAGE_CARS } from '@/data/mock';

// 디자인 "차량 프로필 (@ID)"
export default function CarProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { cars, posts: myPosts } = useApp();
  const feed = useFeed();
  const car = [...cars, ...GARAGE_CARS].find((c) => c.id === id);
  const owner = useMember(car?.ownerId ?? '');

  if (!car) {
    return (
      <View className="flex-1 bg-bg px-5" style={{ paddingTop: insets.top + 8 }}>
        <BackButton />
        <EmptyState title="차를 찾을 수 없어요" />
      </View>
    );
  }

  const mine = car.ownerId === ME;
  const ownPosts = myPosts.filter((p) => p.carId === car.id);
  const posts = mine
    ? feed.filter((p) => ownPosts.some((o) => o.id === p.id))
    : feed.filter((p) => p.authorId === car.ownerId && p.car === car.name).slice(0, 4);
  // 다른 사람 차는 글별 부품 목록이 없어 가장 많이 단 글 기준 (목업)
  const parts = mine
    ? uniqueParts(ownPosts.flatMap((p) => p.photos)).length
    : Math.max(0, ...posts.map((p) => p.partCount));

  return (
    <View className="flex-1 bg-bg">
      <ScrollView contentContainerClassName="gap-6" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <CarImage car={car} width={width} height={300} />
        <View className="gap-4 px-5">
          <View className="gap-1.5">
            <Text className="font-mono text-xl text-text1">@{car.id}</Text>
            <Text className="font-sans text-[15px] text-text2">
              {[car.name, car.gen, car.year, car.owned ? null : '예전에 탄 차'].filter(Boolean).join(' · ')}
            </Text>
          </View>
          {owner && (
            <Link href={{ pathname: '/members/[id]', params: { id: owner.id } }} asChild>
              <Pressable hitSlop={8} className="flex-row items-center gap-2 self-start">
                <Avatar source={owner.avatar} size={24} />
                <Text className="font-sans text-[15px] text-text3">오너 {owner.nickname}</Text>
              </Pressable>
            </Link>
          )}
          <View className="flex-row rounded-xl bg-surface1">
            {[
              ['게시물', posts.length],
              ['튜닝', parts],
            ].map(([label, n]) => (
              <View key={label} className="flex-1 items-center gap-1 py-3.5">
                <Text className="font-mono text-lg text-text1">{n}</Text>
                <Text className="font-sans text-[13px] text-text3">{label}</Text>
              </View>
            ))}
          </View>
          <View className="flex-row gap-3">
            <ActionButton
              label="프로필 공유"
              onPress={() => Share.share({ message: `${car.name} @${car.id}\nhttps://ijiri.net/@${car.id}` })}
            />
            {mine && (
              <ActionButton
                label="차 정보 수정"
                onPress={() => router.push({ pathname: '/cars/[id]/edit', params: { id: car.id } })}
              />
            )}
          </View>
        </View>
        <View className="gap-3">
          <SectionTitle>이 차의 기록</SectionTitle>
          {posts.length === 0 ? <EmptyState title="아직 기록이 없어요" /> : <PostGrid posts={posts} />}
        </View>
      </ScrollView>
      <View className="absolute left-5 rounded-full bg-[rgba(17,20,24,0.72)] p-1.5" style={{ top: insets.top }}>
        <BackButton />
      </View>
    </View>
  );
}

function ActionButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className="h-11 flex-1 items-center justify-center rounded-xl bg-surface2 active:opacity-80">
      <Text className="font-sans-semibold text-[15px] text-text1">{label}</Text>
    </Pressable>
  );
}
