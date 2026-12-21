import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp, type ViewMode } from '@/components/app-store';
import { MenuCard, MenuRow } from '@/components/menu';
import { ScreenHeader } from '@/components/screen-header';
import { toast } from '@/components/toast';

const VIEW_MODE: Record<ViewMode, string> = { back: '뒷면 톡', photo: '사진 톡', both: '둘 다' };

// 디자인 "설정"
export default function Settings() {
  const { loggedIn, viewMode, haptics, blocked, set, signOut } = useApp();

  const logout = () =>
    Alert.alert('로그아웃할까요?', undefined, [
      { text: '취소', style: 'cancel' },
      {
        text: '로그아웃',
        style: 'destructive',
        onPress: () => {
          signOut();
          router.dismissTo('/feed');
          toast.success('로그아웃했어요');
        },
      },
    ]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="설정" />
      </View>
      <ScrollView contentContainerClassName="gap-6 pb-14 pt-6">
        {loggedIn && (
          <MenuCard title="계정">
            <MenuRow label="프로필 편집" onPress={() => router.push('/settings/profile')} />
          </MenuCard>
        )}
        <MenuCard title="앱">
          <MenuRow label="부품 보기 방식" value={VIEW_MODE[viewMode]} onPress={() => router.push('/settings/view-mode')} />
          <MenuRow
            label="진동"
            right={
              <Switch
                value={haptics}
                onValueChange={(v) => set({ haptics: v })}
                accessibilityLabel="진동"
                trackColor={{ true: '#2D62FF', false: '#3A404C' }}
                thumbColor="#FFFFFF"
                ios_backgroundColor="#3A404C"
              />
            }
          />
          <MenuRow label="관심 차종" onPress={() => router.push('/settings/interest-cars')} />
        </MenuCard>
        {loggedIn && (
          <MenuCard title="안전">
            <MenuRow
              label="차단한 사용자"
              value={blocked.length > 0 ? `${blocked.length}명` : undefined}
              onPress={() => router.push('/settings/blocked')}
            />
          </MenuCard>
        )}
        <MenuCard title="정보">
          {/* TODO: 약관 문서 */}
          <MenuRow label="이용약관" onPress={() => toast.info('이용약관은 준비 중이에요')} />
          <MenuRow label="개인정보처리방침" onPress={() => toast.info('개인정보처리방침은 준비 중이에요')} />
          <MenuRow
            label="앱 버전"
            right={<Text className="font-mono text-[13px] text-text3">{Constants.expoConfig?.version}</Text>}
          />
        </MenuCard>
        {loggedIn && (
          <View className="items-start gap-5 px-5">
            <Pressable hitSlop={8} onPress={logout}>
              <Text className="font-sans-medium text-lg text-text1">로그아웃</Text>
            </Pressable>
            <Pressable hitSlop={8} onPress={() => router.push('/settings/withdraw')}>
              <Text className="font-sans text-[15px] text-iconOff">회원 탈퇴</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
