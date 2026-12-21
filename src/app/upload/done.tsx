import { router } from 'expo-router';

import { DoneScreen } from '@/components/auth-step';
import { Cta } from '@/components/cta';

export default function UploadDone() {
  return (
    <DoneScreen
      title="게시물을 올렸어요"
      subtitle="다른 오너들의 차도 구경해 보세요"
      bottom={<Cta label="피드로 가기" onPress={() => router.dismissTo('/feed')} />}
    />
  );
}
