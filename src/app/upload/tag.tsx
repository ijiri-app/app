import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CheckCircle } from '@/components/car-picker';
import { Chips } from '@/components/chips';
import { CATEGORY_BG, CATEGORY_LABEL, type PartCategory } from '@/components/part-chip';
import { SearchField } from '@/components/search-field';
import { UploadHeader } from '@/components/upload-header';
import { useUpload } from '@/components/upload-store';
import { PART_CATALOG, type Part } from '@/data/mock';

const CATEGORIES: PartCategory[] = ['ext', 'int', 'pwr', 'und'];
const FILTERS = ['전체', ...CATEGORIES.map((c) => CATEGORY_LABEL[c])];

// Figma 시안 없음 — "08 Post Detail" 부품 칩과 "09 Search" 목록 스타일을 따름
export default function UploadTag() {
  const { draft, setDraft } = useUpload();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('전체');

  const { parts } = draft;
  const name = query.trim();
  const q = name.toLowerCase();
  // TODO: 부품 검색 API
  const results = PART_CATALOG.filter(
    (p) => (filter === '전체' || CATEGORY_LABEL[p.category] === filter) && p.name.toLowerCase().includes(q),
  );
  const known = [...PART_CATALOG, ...parts].some((p) => p.name.toLowerCase() === q);

  const remove = (id: string) => setDraft({ parts: parts.filter((p) => p.id !== id) });
  const toggle = (part: Part) =>
    parts.some((p) => p.id === part.id) ? remove(part.id) : setDraft({ parts: [...parts, part] });
  const addCustom = (category: PartCategory) => {
    setDraft({ parts: [...parts, { id: `custom-${q}`, name, category }] });
    setQuery('');
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="gap-5 pb-4 pt-2">
        <UploadHeader title="부품 태그" onNext={() => router.push('/upload/details')} />
        <View className="gap-4">
          <View className="px-5">
            <SearchField value={query} onChangeText={setQuery} placeholder="부품 이름으로 찾기" maxLength={40} />
          </View>
          <Chips items={FILTERS} value={filter} onChange={setFilter} />
        </View>
      </View>

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView className="flex-1" contentContainerClassName="gap-6 px-5 pb-10 pt-2" keyboardShouldPersistTaps="handled">
          {parts.length > 0 ? (
            <View className="gap-3">
              <View className="flex-row items-end gap-2">
                <Text className="font-sans-medium text-lg text-text1">단 부품</Text>
                <Text className="font-mono text-[13px] text-text3">{parts.length}</Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {parts.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => remove(p.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`${p.name} 빼기`}
                    className={`flex-row items-center gap-2 rounded-2xl px-3 py-1.5 active:opacity-80 ${CATEGORY_BG[p.category]}`}>
                    <Text className="shrink font-sans text-[15px] text-onAccent">{p.name}</Text>
                    <Image source={require('@/assets/icons/x-16.svg')} style={{ width: 16, height: 16 }} tintColor="#FFFFFF" />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : (
            <Text className="font-sans text-[15px] text-text3">차에 단 부품을 골라 주세요. 순정이면 그냥 넘어가도 돼요.</Text>
          )}

          {name.length > 0 && !known && (
            <View className="gap-3 rounded-xl bg-surface1 p-4">
              <Text className="font-sans text-[15px] text-text2">
                <Text className="font-sans-semibold text-text1">{name}</Text> 직접 추가하기
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => addCustom(c)}
                    accessibilityRole="button"
                    accessibilityLabel={`${CATEGORY_LABEL[c]}에 추가`}
                    className={`rounded-2xl px-3 py-1.5 active:opacity-80 ${CATEGORY_BG[c]}`}>
                    <Text className="font-sans text-[15px] text-onAccent">{CATEGORY_LABEL[c]}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <View className="gap-1">
            {results.map((p, i) => {
              const checked = parts.some((x) => x.id === p.id);
              return (
                <View key={p.id} className="gap-1">
                  {i > 0 && <View className="h-px bg-surface3" />}
                  <Pressable
                    onPress={() => toggle(p)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    className="flex-row items-center justify-between gap-4 py-2.5">
                    <Text className="shrink font-sans-semibold text-[15px] text-onAccent">{p.name}</Text>
                    <View className="flex-row items-center gap-3">
                      <Text className="font-sans text-[15px] text-text3">{CATEGORY_LABEL[p.category]}</Text>
                      <CheckCircle checked={checked} />
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
