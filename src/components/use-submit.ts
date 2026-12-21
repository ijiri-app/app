import { useState } from 'react';

import { toast } from '@/components/toast';
import { errorText } from '@/lib/api';

/** 서버 요청 버튼: 처리 중에는 다시 못 누르게 하고, 실패하면 토스트로 알림 */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const run = async (job: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    try {
      await job();
    } catch (e) {
      toast.error(errorText(e));
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
