import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ME, useApp } from '@/components/app-store';
import { Avatar } from '@/components/avatar';
import { GarageCard } from '@/components/car-card';
import { EmptyState, SectionTitle } from '@/components/menu';
import { PostGrid } from '@/components/post-grid';
import { useFeed, useMember } from '@/components/posts';
import { ScreenHeader } from '@/components/screen-header';
import { GARAGE_CARS } from '@/data/mock';

// 디자인 "다른 오너 프로필" (내 게시물 보기도 같은 화면)
export default function MemberProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { cars: myCars } = useApp();
  const member = useMember(id);
  const feed = useFeed();
  const mine = id === ME;
  const cars = mine ? myCars : GARAGE_CARS.filter((c) => c.ownerId === id);
  const authored = feed.filter((p) => p.authorId === id);
  // 목업 피드는 같은 글이 반복돼서 앞의 몇 개만
  const posts = mine ? authored : authored.slice(0, 4);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader
          title=""
          right={
            member &&
            !mine && (
              <Pressable
                hitSlop={8}
                accessibilityLabel="더보기"
                onPress={() => router.push({ pathname: '/report', params: { memberId: id } })}>
                <Image source={require('@/assets/icons/more.svg')} style={{ width: 28, height: 28 }} />
              </Pressable>
            )
          }
        />
      </View>
      {!member ? (
        <EmptyState title="회원을 찾을 수 없어요" />
      ) : (
        <ScrollView contentContainerClassName="gap-8 pb-14 pt-4">
          <View className="flex-row items-center gap-3.5 px-5">
            <Avatar source={member.avatar} size={64} />
            <View className="flex-1 gap-1">
              <Text className="font-sans-semibold text-2xl text-text1">{member.nickname}</Text>
              <Text className="font-sans text-[15px] text-text3">
                차 {cars.length}대 · 게시물 {posts.length}개
              </Text>
            </View>
          </View>
          {cars.length > 0 && (
            <View className="gap-3">
              <SectionTitle>차고</SectionTitle>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-5">
                {cars.map((c) => (
                  <GarageCard key={c.id} car={c} />
                ))}
              </ScrollView>
            </View>
          )}
          <View className="gap-3">
            <SectionTitle>게시물</SectionTitle>
            {posts.length === 0 ? <EmptyState title="아직 게시물이 없어요" /> : <PostGrid posts={posts} />}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
