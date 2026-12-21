import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { CodeField, StepHeading, StepScreen } from '@/components/auth-step';
import { Cta } from '@/components/cta';
import { toast } from '@/components/toast';
import { useSubmit } from '@/components/use-submit';

// "05 Signup 2 Code" / "06 Password Reset 2 Code" 공통
export function CodeVerifyScreen({
  email,
  onSubmit,
  onResend,
  hint,
}: {
  email: string;
  onSubmit: (code: string) => Promise<unknown>;
  onResend: () => Promise<unknown>;
  hint: string;
}) {
  const [code, setCode] = useState('');
  const { busy, run } = useSubmit();

  return (
    <StepScreen step={2} bottom={<Cta label="확인" enabled={code.length === 6 && !busy} onPress={() => run(() => onSubmit(code))} />}>
      <StepHeading title="메일로 받은 코드를 입력해 주세요">
        <View className="flex-row gap-2">
          <Text className="font-sans text-[15px] text-text3">{email}</Text>
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Text className="font-sans text-[15px] text-onAccent underline">바꾸기</Text>
          </Pressable>
        </View>
      </StepHeading>
      <CodeField value={code} onChange={setCode} onResend={() =>
          run(async () => {
            await onResend();
            toast.success('코드를 다시 보냈어요');
          })
        }
      />
      <Text className="font-sans text-[15px] leading-[22px] text-text3">{hint}</Text>
    </StepScreen>
  );
}
