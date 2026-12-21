import { router, useLocalSearchParams } from 'expo-router';

import { CodeVerifyScreen } from '@/components/code-verify-screen';
import { flow, sendResetCode } from '@/lib/auth';

// Figma "06 Password Reset 2 Code / *"
export default function ResetPasswordVerify() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  return (
    <CodeVerifyScreen
      email={email}
      // 코드만 따로 확인하는 API 가 없어서, 새 비밀번호와 함께 보내 확인함
      onSubmit={async (code) => {
        flow.resetCode = code;
        router.push({ pathname: '/reset-password/new', params: { email } });
      }}
      onResend={() => sendResetCode(email)}
      hint="메일이 안 오면 가입한 이메일이 맞는지 확인해 주세요"
    />
  );
}
