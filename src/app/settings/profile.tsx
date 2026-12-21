import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LOGIN_LABEL, useApp } from '@/components/app-store';
import { MenuCard, MenuRow } from '@/components/menu';
import { ScreenHeader } from '@/components/screen-header';
import { TextField } from '@/components/text-field';
import { toast } from '@/components/toast';
import { useSubmit } from '@/components/use-submit';
import { updateNickname } from '@/lib/auth';

// 디자인 "프로필 편집"
export default function ProfileEdit() {
  const { nickname, memberId, lastLogin, set } = useApp();
  const { busy, run } = useSubmit();
  const [name, setName] = useState(nickname);
  const n = name.trim();
  const ready = n.length >= 2 && n.length <= 12 && n !== nickname;

  const save = () =>
    run(async () => {
      if (memberId) await updateNickname(n);
      set({ nickname: n });
      router.back();
      toast.success('프로필을 저장했어요');
    });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="프로필 편집" onNext={save} nextLabel="저장" nextEnabled={ready && !busy} />
      </View>
      <ScrollView contentContainerClassName="gap-6 pb-14 pt-8" keyboardShouldPersistTaps="handled">
        {/* TODO: 프로필 사진 바꾸기 */}
        <View className="size-24 items-center justify-center self-center rounded-full bg-surface4">
          <Image source={require('@/assets/icons/tab-user.svg')} style={{ width: 32, height: 40 }} />
        </View>
        <View className="px-5">
          <TextField
            label="닉네임"
            value={name}
            onChangeText={setName}
            maxLength={12}
            autoCapitalize="none"
            autoCorrect={false}
            right={<Text className="font-mono text-[13px] text-text3">{n.length}/12</Text>}
            helper={<Text className="font-sans text-[15px] text-text3">2~12자로 정해 주세요</Text>}
          />
        </View>
        {lastLogin && (
          <MenuCard title="로그인 정보">
            <MenuRow label={LOGIN_LABEL[lastLogin]} />
          </MenuCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
