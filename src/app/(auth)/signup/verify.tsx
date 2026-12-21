import { router, useLocalSearchParams } from 'expo-router';

import { CodeVerifyScreen } from '@/components/code-verify-screen';
import { flow, sendSignupCode, verifySignupCode } from '@/lib/auth';

// Figma "05 Signup 2 Code / *"
export default function SignupVerify() {
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  return (
    <CodeVerifyScreen
      email={email}
      onSubmit={async (code) => {
        flow.verificationToken = (await verifySignupCode(email, code)).verificationToken;
        router.push({ pathname: '/signup/profile', params: { email } });
      }}
      onResend={() => sendSignupCode(email)}
      hint="메일이 안 오면 이미 가입한 이메일일 수 있어요"
    />
  );
}
