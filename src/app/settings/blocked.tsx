import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { Avatar } from '@/components/avatar';
import { EmptyState, PillButton } from '@/components/menu';
import { ScreenHeader } from '@/components/screen-header';
import { toast } from '@/components/toast';
import { MEMBERS } from '@/data/mock';

// 디자인 "차단한 사용자"
export default function Blocked() {
  const { blocked, set } = useApp();
  const members = MEMBERS.filter((m) => blocked.includes(m.id));

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="차단한 사용자" />
      </View>
      <ScrollView contentContainerClassName="gap-4 pb-14 pt-6">
        <Text className="px-5 font-sans text-[15px] leading-[22px] text-text3">
          차단한 사람의 게시물은 피드와 검색에 보이지 않아요. 상대에게는 알리지 않아요.
        </Text>
        {members.length === 0 && <EmptyState title="차단한 사람이 없어요" />}
        <View className="px-5">
          {members.map((m, i) => (
            <View key={m.id}>
              {i > 0 && <View className="h-px bg-surface3" />}
              <View className="min-h-16 flex-row items-center gap-3">
                <Avatar source={m.avatar} size={40} />
                <Text className="flex-1 font-sans-semibold text-[15px] text-text1">{m.nickname}</Text>
                <PillButton
                  outline
                  label="차단 해제"
                  onPress={() => {
                    set((s) => ({ blocked: s.blocked.filter((b) => b !== m.id) }));
                    toast.success(`${m.nickname} 차단을 풀었어요`);
                  }}
                />
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
