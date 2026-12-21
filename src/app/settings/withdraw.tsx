import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { ScreenHeader } from '@/components/screen-header';
import { toast } from '@/components/toast';
import { useSubmit } from '@/components/use-submit';
import { withdraw } from '@/lib/auth';

const NOTES = [
  '바로 로그아웃되고, 내 게시물과 차량 프로필은 아무에게도 보이지 않아요.',
  '30일 뒤에 사진을 포함한 모든 기록이 완전히 지워져요. 되돌릴 수 없어요.',
  '30일 동안은 같은 계정으로 다시 가입할 수 없어요.',
  '카카오로 가입했다면 이지리와의 연결도 끊어요.',
];

// 디자인 "회원 탈퇴"
export default function Withdraw() {
  const { memberId, signOut } = useApp();
  const { busy, run } = useSubmit();
  const [ok, setOk] = useState(false);

  const submit = () =>
    run(async () => {
      if (memberId) await withdraw();
      signOut();
      router.dismissTo('/feed');
      toast.success('탈퇴했어요. 그동안 고마웠어요');
    });

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <View className="pt-2">
        <ScreenHeader title="회원 탈퇴" />
      </View>
      <ScrollView className="flex-1" contentContainerClassName="gap-5 px-5 pt-8">
        <Text className="font-sans-semibold text-2xl text-text1">탈퇴하기 전에 확인해 주세요</Text>
        <View className="gap-3.5">
          {NOTES.map((n) => (
            <View key={n} className="flex-row gap-2.5">
              <View className="mt-2 size-1.5 rounded-full bg-muted" />
              <Text className="flex-1 font-sans text-[15px] leading-[22px] text-textBody">{n}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View className="gap-4 px-5">
        <Pressable
          onPress={() => setOk((v) => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: ok }}
          className="min-h-11 flex-row items-center gap-3">
          <View
            className={`size-5 items-center justify-center rounded border-2 ${ok ? 'border-accent bg-accent' : 'border-lineStrong bg-surface1'}`}>
            {ok && <Image source={require('@/assets/icons/check-on.svg')} style={{ width: 12, height: 12 }} />}
          </View>
          <Text className="font-sans-medium text-lg text-text1">위 내용을 모두 확인했어요</Text>
        </Pressable>
        <Pressable
          onPress={submit}
          disabled={!ok || busy}
          accessibilityRole="button"
          className={`h-[52px] items-center justify-center rounded-xl active:opacity-80 ${ok ? 'bg-danger' : 'bg-surface2'}`}>
          <Text className={`font-sans-semibold text-xl ${ok ? 'text-text1' : 'text-muted'}`}>탈퇴하기</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
