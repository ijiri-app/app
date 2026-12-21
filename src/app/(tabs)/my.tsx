import { Image } from 'expo-image';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LOGIN_LABEL, useApp } from '@/components/app-store';
import { Avatar } from '@/components/avatar';
import { GarageCard } from '@/components/car-card';
import { Cta } from '@/components/cta';
import { PillButton, SectionTitle } from '@/components/menu';

// 디자인 "마이"
export default function My() {
  const { loggedIn, lastLogin, nickname, posts, wishlist, likes, cars, interestCars } = useApp();

  const stats: { label: string; count: number; href: Href }[] = [
    { label: '내 게시물', count: posts.length, href: '/members/me' },
    { label: '위시리스트', count: wishlist.length, href: '/wishlist' },
    { label: '좋아요', count: likes.length, href: '/likes' },
  ];

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="flex-row items-center justify-between px-5 pt-2">
        <Text className="font-sans-semibold text-2xl text-text1">마이</Text>
        <Pressable hitSlop={8} accessibilityRole="button" accessibilityLabel="설정" onPress={() => router.push('/settings')}>
          <Image source={require('@/assets/icons/settings.svg')} style={{ width: 28, height: 28 }} />
        </Pressable>
      </View>

      <ScrollView contentContainerClassName="gap-8 pb-36 pt-6">
        {loggedIn ? (
          <>
            <View className="gap-5 px-5">
              <View className="flex-row items-center gap-3.5">
                <Avatar size={60} />
                <View className="flex-1 gap-1">
                  <Text className="font-sans-semibold text-xl text-text1">{nickname}</Text>
                  {lastLogin && <Text className="font-sans text-[13px] text-text3">{LOGIN_LABEL[lastLogin]} 로그인</Text>}
                </View>
                <PillButton label="프로필 편집" onPress={() => router.push('/settings/profile')} />
              </View>
              <View className="flex-row rounded-xl bg-surface1">
                {stats.map((s) => (
                  <Pressable
                    key={s.label}
                    onPress={() => router.navigate(s.href)}
                    accessibilityLabel={`${s.label} ${s.count}개`}
                    className="flex-1 items-center gap-1.5 py-4 active:opacity-70">
                    <Text className="font-mono text-lg text-text1">{s.count}</Text>
                    <Text className="font-sans text-[13px] text-text3">{s.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="gap-3">
              <SectionTitle right={cars.length > 0 && <Text className="font-sans text-[13px] text-text3">{cars.length}대</Text>}>
                내 차고
              </SectionTitle>
              {cars.length === 0 ? (
                <View className="mx-5 gap-4 rounded-xl bg-surface1 p-5">
                  <View className="gap-1.5">
                    <Text className="font-sans-medium text-lg text-text1">아직 등록한 차가 없어요</Text>
                    <Text className="font-sans text-[15px] leading-[22px] text-text3">
                      차가 생기면 등록하고 튜닝 기록을 남겨 보세요. 그전까지는 관심 차종으로 구경하면 돼요.
                    </Text>
                  </View>
                  <Cta label="내 차 등록" onPress={() => router.push('/cars/new')} />
                </View>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2.5 px-5">
                  {cars.map((c) => (
                    <GarageCard key={c.id} car={c} />
                  ))}
                  <Pressable
                    onPress={() => router.push('/cars/new')}
                    accessibilityRole="button"
                    className="w-28 items-center justify-center gap-2 rounded-xl border border-dashed border-lineStrong active:opacity-80">
                    <Image source={require('@/assets/icons/plus-20.svg')} style={{ width: 20, height: 20 }} />
                    <Text className="font-sans text-[13px] text-text3">차 추가</Text>
                  </Pressable>
                </ScrollView>
              )}
            </View>
          </>
        ) : (
          <View className="mx-5 gap-5 rounded-xl bg-surface1 p-5">
            <View className="gap-1.5">
              <Text className="font-sans-semibold text-xl text-text1">로그인하고 내 차고를 만들어요</Text>
              <Text className="font-sans text-[15px] leading-[22px] text-text3">
                마음에 드는 부품을 담고, 내 차의 튜닝 기록을 남길 수 있어요.
              </Text>
            </View>
            <Cta label="로그인" onPress={() => router.push('/login')} />
          </View>
        )}

        <View className="gap-3">
          <SectionTitle
            right={
              <Pressable hitSlop={12} onPress={() => router.push('/settings/interest-cars')} accessibilityLabel="관심 차종 편집">
                <Text className="font-sans text-[15px] text-text3">편집</Text>
              </Pressable>
            }>
            관심 차종
          </SectionTitle>
          <View className="flex-row flex-wrap gap-2 px-5">
            {interestCars.map((c) => (
              <View key={c} className="h-8 justify-center rounded-2xl bg-surface2 px-3">
                <Text className="font-sans text-[15px] text-textBody">{c}</Text>
              </View>
            ))}
            {interestCars.length === 0 && <Text className="font-sans text-[15px] text-text3">고른 차종이 없어요</Text>}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
