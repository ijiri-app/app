import { Image } from 'expo-image';
import { Link, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { BackButton } from '@/components/back-button';
import { Chips } from '@/components/chips';
import { Cta } from '@/components/cta';
import { EditedPhoto } from '@/components/edited-photo';
import { EmptyState, SectionTitle } from '@/components/menu';
import { CATEGORY_LABEL, PartChip } from '@/components/part-chip';
import { uniqueParts, useFeed } from '@/components/posts';
import { useWishlist } from '@/components/use-actions';
import { PART_CATALOG } from '@/data/mock';
import { seenParts } from '@/lib/queries';

// 디자인 "부품 상세"
export default function PartDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const { posts, wishlist } = useApp();
  const wish = useWishlist();
  const feed = useFeed();
  const [car, setCar] = useState('전체');

  // TODO: 부품 상세 API. 직접 입력한 부품은 내 글과 위시리스트에서 찾음
  const part = [...PART_CATALOG, ...seenParts.values(), ...uniqueParts(posts.flatMap((p) => p.photos)), ...wishlist].find((p) => p.id === id);
  // 목업: 부품별 게시물 데이터가 없어 앞쪽 글을 보여 줌
  const seen = feed.slice(0, 8);
  const cars = ['전체', ...new Set(seen.map((p) => p.car))];
  const shown = seen.filter((p) => car === '전체' || p.car === car).slice(0, 6);
  const cell = Math.floor((width - 40 - 8) / 3);

  if (!part) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg">
        <View className="px-5 pt-2">
          <BackButton />
        </View>
        <EmptyState title="부품을 찾을 수 없어요" />
      </SafeAreaView>
    );
  }

  const together = PART_CATALOG.filter((p) => p.id !== part.id && p.kind !== part.kind).slice(0, 5);
  const saved = wish.has(part.id);

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <View className="px-5 pt-2">
        <BackButton />
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-8 pb-6 pt-6">
        <View className="flex-row items-center gap-4 px-5">
          <View className="flex-1 gap-2">
            <Text className="font-sans text-[15px] text-text3">
              {[CATEGORY_LABEL[part.category], part.kind, part.brand].filter(Boolean).join(' · ')}
            </Text>
            <Text className="font-sans-semibold text-[28px] leading-[34px] text-text1">{part.name}</Text>
          </View>
          {part.image && <Image source={part.image} contentFit="cover" style={{ width: 96, height: 96, borderRadius: 12 }} />}
        </View>

        <View className="gap-3">
          <SectionTitle>이 부품 단 차들</SectionTitle>
          <Chips items={cars} value={car} onChange={setCar} />
          <View className="flex-row flex-wrap gap-1 px-5">
            {shown.map((p) => (
              <Link key={p.id} href={{ pathname: '/posts/[id]', params: { id: p.id } }} asChild>
                <Pressable
                  accessibilityLabel={`${p.year} ${p.car} 게시물`}
                  className="overflow-hidden rounded-lg active:opacity-80"
                  style={{ width: cell, height: cell }}>
                  {typeof p.image !== 'object' ? (
                    <Image source={p.image} contentFit="cover" style={{ width: cell, height: cell }} />
                  ) : (
                    <EditedPhoto photo={p.image} width={cell} />
                  )}
                </Pressable>
              </Link>
            ))}
          </View>
        </View>

        <View className="gap-3">
          <SectionTitle>같이 단 부품</SectionTitle>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-5">
            {together.map((p) => (
              <PartChip key={p.id} id={p.id} name={p.name} category={p.category} />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
      <View className="px-5 pt-3">
        {saved ? (
          <Pressable
            onPress={() => wish.toggle(part)}
            accessibilityRole="button"
            className="h-[52px] items-center justify-center rounded-xl border border-lineStrong active:opacity-80">
            <Text className="font-sans-semibold text-xl text-text1">위시리스트에서 빼기</Text>
          </Pressable>
        ) : (
          <Cta label="위시리스트에 담기" onPress={() => wish.toggle(part)} />
        )}
      </View>
    </SafeAreaView>
  );
}
