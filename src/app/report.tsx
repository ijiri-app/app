import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useApp } from '@/components/app-store';
import { Cta } from '@/components/cta';
import { Radio } from '@/components/menu';
import { Sheet } from '@/components/sheet';
import { toast } from '@/components/toast';

const REASONS = [
  '스팸·광고',
  '음란하거나 선정적이에요',
  '욕설·혐오 표현',
  '번호판 같은 개인정보가 보여요',
  '공도 위험 운전·불법 튜닝 홍보',
  '기타',
];

// 디자인 "신고 시트"
export default function Report() {
  const { memberId } = useLocalSearchParams<{ memberId?: string; postId?: string }>();
  const { blocked, set } = useApp();
  const [reason, setReason] = useState<string | null>(null);

  const unblock = () => set((s) => ({ blocked: s.blocked.filter((b) => b !== memberId) }));
  const block = () => {
    if (!memberId) return;
    set((s) => ({ blocked: [...s.blocked.filter((b) => b !== memberId), memberId] }));
    // 보던 글/프로필에서 나와 피드로
    router.dismissTo('/feed');
    toast.success('차단했어요. 이제 이 사람 글이 안 보여요', { action: { label: '되돌리기', onPress: unblock } });
  };

  return (
    <Sheet title="신고하기" onClose={() => router.back()}>
      {(close) => (
        <View>
          <Text className="pb-2 font-sans text-[15px] text-text3">신고한 내용은 운영자만 봐요. 상대에게 알리지 않아요.</Text>
          {REASONS.map((r, i) => (
            <View key={r}>
              {i > 0 && <View className="h-px bg-surface4" />}
              <Pressable
                onPress={() => setReason(r)}
                accessibilityRole="radio"
                accessibilityState={{ checked: r === reason }}
                className="min-h-[52px] flex-row items-center gap-3">
                <Radio checked={r === reason} />
                <Text className="font-sans-medium text-lg text-text1">{r}</Text>
              </Pressable>
            </View>
          ))}
          <View className="items-center gap-5 pt-4">
            {/* TODO: 신고 API */}
            <Cta label="신고하기" enabled={!!reason} onPress={() => close(() => toast.success('신고를 접수했어요'))} />
            {memberId && !blocked.includes(memberId) && (
              <Pressable hitSlop={8} onPress={() => close(block)}>
                <Text className="font-sans text-[15px] text-dangerText">이 사용자 차단하기</Text>
              </Pressable>
            )}
          </View>
        </View>
      )}
    </Sheet>
  );
}
