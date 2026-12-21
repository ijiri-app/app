import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { BackButton } from '@/components/back-button';

// Figma "11 Upload *" 상단: 뒤로 + 제목 + 오른쪽 동작
export function ScreenHeader({
  title,
  onNext,
  nextLabel = '다음',
  nextEnabled = true,
  right,
}: {
  title: string;
  /** 없으면 오른쪽 글자 버튼 숨김 */
  onNext?: () => void;
  nextLabel?: string;
  nextEnabled?: boolean;
  right?: ReactNode;
}) {
  return (
    <View className="flex-row items-center justify-between px-5">
      <View className="flex-1 flex-row items-center gap-4">
        <BackButton />
        <Text className="shrink font-sans-semibold text-2xl text-text1" numberOfLines={1}>
          {title}
        </Text>
      </View>
      {onNext && (
        <Pressable onPress={onNext} disabled={!nextEnabled} hitSlop={12} accessibilityRole="button">
          <Text className={`font-sans-semibold text-[15px] ${nextEnabled ? 'text-accent' : 'text-muted'}`}>
            {nextLabel}
          </Text>
        </Pressable>
      )}
      {right}
    </View>
  );
}
