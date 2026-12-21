import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useRef } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useApp, type LoginMethod } from '@/components/app-store';
import { CATEGORY_LABEL } from '@/components/part-chip';
import { Sheet } from '@/components/sheet';
import { toast } from '@/components/toast';

// 디자인 "로그인 바텀시트": 구경하다가 로그인이 필요한 동작을 눌렀을 때
export default function LoginSheet() {
  const { pendingPart: part, signIn, cancelPending, lastLogin, loggedIn } = useApp();
  const toEmail = useRef(false);

  return (
    <Sheet
      onClose={() => {
        // 이메일 로그인으로 넘어갈 때만 하던 일을 기억해 둠
        if (!toEmail.current) cancelPending();
        router.back();
      }}>
      {(close) => {
        // TODO: 카카오/Google SDK 연동 후 POST /auth/login. 개발 중에는 서버 없이 로그인된 것으로만 처리
        const login = (method: LoginMethod) => {
          if (!__DEV__) {
            toast.info('소셜 로그인은 준비 중이에요');
            return;
          }
          if (loggedIn) return;
          const resume = signIn(method);
          close(resume);
        };
        return (
          <View className="gap-6">
            {part && (
              <View className="flex-row items-center gap-3 rounded-xl bg-bg p-3">
                {part.image && (
                  <Image source={part.image} contentFit="cover" style={{ width: 56, height: 56, borderRadius: 8 }} />
                )}
                <View className="flex-1 gap-1">
                  <Text className="font-sans text-[13px] text-text3">
                    {[CATEGORY_LABEL[part.category], part.kind].filter(Boolean).join(' · ')}
                  </Text>
                  <Text className="font-sans-medium text-lg text-text1">{part.name}</Text>
                </View>
                <View className="rounded-2xl bg-accentBody px-3 py-1">
                  <Text className="font-sans-semibold text-[13px] text-[#8FB3FF]">담는 중</Text>
                </View>
              </View>
            )}
            <View className="gap-2">
              <Text className="font-sans-semibold text-2xl text-text1">
                {part ? '로그인하면 바로 담아 둘게요' : '로그인하고 이어서 해요'}
              </Text>
              <Text className="font-sans text-[15px] leading-[22px] text-text3">
                위시리스트는 어느 기기에서든 그대로 보여요. 골라 둔 관심 차종도 이어져요.
              </Text>
            </View>
            <View className="gap-3">
              <SocialButton
                label="카카오 로그인"
                icon={require('@/assets/icons/kakao.svg')}
                className="bg-[#FEE500]"
                last={lastLogin === 'kakao'}
                onPress={() => login('kakao')}
              />
              <SocialButton
                label="Google 계정으로 로그인"
                icon={require('@/assets/icons/google.svg')}
                className="bg-[#F2F2F2]"
                last={lastLogin === 'google'}
                onPress={() => login('google')}
              />
            </View>
            <View className="items-center gap-5 pb-2">
              <Pressable hitSlop={8} onPress={() => {
                  toEmail.current = true;
                  close(() => router.push('/email-login'));
                }}>
                <Text className="font-sans text-[15px] text-text2">이메일로 로그인</Text>
              </Pressable>
              <Pressable
                hitSlop={8}
                onPress={() => close()}>
                <Text className="font-sans text-[15px] text-iconOff">나중에 할게요</Text>
              </Pressable>
            </View>
          </View>
        );
      }}
    </Sheet>
  );
}

function SocialButton({
  label,
  icon,
  className,
  last,
  onPress,
}: {
  label: string;
  icon: number;
  className: string;
  last: boolean;
  onPress: () => void;
}) {
  return (
    <View>
      <Pressable
        onPress={onPress}
        className={`h-[52px] flex-row items-center justify-center gap-2 rounded-xl active:opacity-80 ${className}`}>
        <Image source={icon} style={{ width: 20, height: 20 }} />
        <Text className="font-sans-semibold text-xl text-black">{label}</Text>
      </Pressable>
      {last && (
        <View pointerEvents="none" className="absolute -top-[13px] right-[11px] rounded-2xl bg-accent px-3 py-1">
          <Text className="font-sans-semibold text-[13px] text-text1">최근에 이 방법으로 로그인했어요</Text>
        </View>
      )}
    </View>
  );
}
