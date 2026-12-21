import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { BackButton } from '@/components/back-button';
import { Cta } from '@/components/cta';
import { TextField } from '@/components/text-field';
import { useSubmit } from '@/components/use-submit';
import { login } from '@/lib/auth';

// Figma "04 Email Login / *"
export default function EmailLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { startSession } = useApp();
  const { busy, run } = useSubmit();
  const ready = email.trim().length > 0 && password.length > 0;

  const submit = () => run(async () => {
    const resume = await startSession(await login(email.trim(), password), 'email');
    if (resume) {
      // 로그인 시트에서 넘어온 경우: 보던 화면으로 돌아가 하던 일을 이어서
      router.back();
      resume();
    } else {
      router.replace('/feed');
    }
  });

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <KeyboardAvoidingView keyboardVerticalOffset={12} className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View className="px-5 pt-2">
          <BackButton />
        </View>
        <ScrollView className="flex-1" contentContainerClassName="items-center gap-6 px-5 pt-[23px]" keyboardShouldPersistTaps="handled">
          <Text className="self-start font-sans-semibold text-2xl text-text1">이메일로 로그인</Text>
          <TextField
            label="이메일"
            value={email}
            onChangeText={setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <TextField
            label="비밀번호"
            value={password}
            onChangeText={setPassword}
            placeholder="비밀번호"
            password
            autoComplete="current-password"
          />
          <Link href="/reset-password/request">
            <Text className="font-sans text-[15px] text-textBody">비밀번호 찾기</Text>
          </Link>
        </ScrollView>

        <View className="items-center gap-6 px-5 pt-2">
          <Cta label="로그인" enabled={ready && !busy} onPress={submit} />
          <Link href="/signup/email" asChild>
            <Pressable hitSlop={8}>
              <Text className="font-sans text-[15px] text-text2">회원가입</Text>
            </Pressable>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
