import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chips } from '@/components/chips';
import { EmptyState, PillButton } from '@/components/menu';
import { CATEGORY_BG, CATEGORY_LABEL, type PartCategory } from '@/components/part-chip';
import { useWishlist } from '@/components/use-actions';

const CATEGORIES: PartCategory[] = ['ext', 'int', 'pwr', 'und'];

// 위시리스트는 디자인 시안이 없어 검색 목록과 카드 스타일을 따름
export default function Wishlist() {
  const { wishlist, remove } = useWishlist();
  const [picked, setFilter] = useState('전체');
  const filters = ['전체', ...CATEGORIES.filter((c) => wishlist.some((p) => p.category === c)).map((c) => CATEGORY_LABEL[c])];
  const filter = filters.includes(picked) ? picked : '전체';
  const parts = wishlist.filter((p) => filter === '전체' || CATEGORY_LABEL[p.category] === filter);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="flex-row items-end gap-2 px-5 pt-2">
        <Text className="font-sans-semibold text-2xl text-text1">위시리스트</Text>
        {wishlist.length > 0 && <Text className="font-mono text-[13px] text-text3">{wishlist.length}</Text>}
      </View>
      {wishlist.length === 0 ? (
        <EmptyState
          title="아직 담은 부품이 없어요"
          action={<PillButton label="부품 구경하기" onPress={() => router.navigate('/search')} />}>
          부품 화면에서 담으면 여기에 모여요
        </EmptyState>
      ) : (
        <ScrollView contentContainerClassName="gap-4 pb-36 pt-6">
          <Chips items={filters} value={filter} onChange={setFilter} />
          <View className="px-5">
            {parts.map((p, i) => (
              <View key={p.id}>
                {i > 0 && <View className="h-px bg-surface3" />}
                <View className="flex-row items-center gap-3 py-3">
                  <Link href={{ pathname: '/parts/[id]', params: { id: p.id } }} asChild>
                    <Pressable className="flex-1 flex-row items-center gap-3 active:opacity-80">
                      {p.image ? (
                        <Image source={p.image} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 8 }} />
                      ) : (
                        <View className={`size-14 items-center justify-center rounded-lg ${CATEGORY_BG[p.category]}`}>
                          <Text className="font-sans-semibold text-xl text-onAccent">{p.name[0]}</Text>
                        </View>
                      )}
                      <View className="flex-1 gap-1">
                        <Text className="font-sans-semibold text-[15px] text-text1">{p.name}</Text>
                        <Text className="font-sans text-[13px] text-text3">
                          {[CATEGORY_LABEL[p.category], p.kind].filter(Boolean).join(' · ')}
                        </Text>
                      </View>
                    </Pressable>
                  </Link>
                  <Pressable hitSlop={12} accessibilityLabel={`${p.name} 빼기`} onPress={() => remove(p)}>
                    <Image source={require('@/assets/icons/x-24.svg')} style={{ width: 24, height: 24 }} />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
