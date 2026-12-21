import { router } from 'expo-router';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import type { UploadPhoto } from '@/components/upload-store';
import { toast } from '@/components/toast';
import type { GarageCar, Part } from '@/data/mock';
import { getSession, loadSession, onSessionLost, saveSession } from '@/lib/api';
import { getMe, logout, type AuthResult } from '@/lib/auth';
import { pullInterestCars, pushInterestCars, queryClient } from '@/lib/queries';

export type LoginMethod = 'kakao' | 'google' | 'email';
export const LOGIN_LABEL: Record<LoginMethod, string> = { kakao: '카카오', google: 'Google', email: '이메일' };
export type ViewMode = 'back' | 'photo' | 'both';

/** 이 앱에서 직접 올린 게시물 */
export type MyPost = {
  id: string;
  carId: string;
  car: string;
  year: string;
  style: string;
  title: string;
  body: string;
  tags: string[];
  photos: UploadPhoto[];
};

type State = {
  loggedIn: boolean;
  /** 서버 회원 ID. 개발용 소셜 로그인처럼 서버 세션이 없으면 undefined */
  memberId?: number;
  lastLogin?: LoginMethod;
  nickname: string;
  interestCars: string[];
  wishlist: Part[];
  likes: string[];
  blocked: string[];
  cars: GarageCar[];
  posts: MyPost[];
  viewMode: ViewMode;
  /** 뒷면 탭 민감도: 0 살짝, 1 보통, 2 세게 */
  tapLevel: number;
  haptics: boolean;
  coachSeen: boolean;
};

export const ME = 'me';

// TODO: 차고·위시리스트·게시물·좋아요·차단은 API 연동 전이라 앱을 다시 켜면 초기화됨
const INITIAL: State = {
  loggedIn: false,
  nickname: '이지리오너482913',
  interestCars: [],
  wishlist: [],
  likes: [],
  blocked: [],
  cars: [],
  posts: [],
  viewMode: 'both',
  tapLevel: 1,
  haptics: true,
  coachSeen: false,
};

type Store = State & {
  set: (patch: Partial<State> | ((s: State) => Partial<State>)) => void;
  /** 로그인돼 있으면 바로 실행, 아니면 로그인 시트를 띄우고 로그인 뒤에 이어서 실행 */
  requireLogin: (action: () => void, part?: Part) => void;
  pendingPart?: Part;
  /** 로그인 처리 후, 이어서 실행할 동작을 돌려줌 */
  signIn: (method: LoginMethod) => (() => void) | undefined;
  /** 서버가 준 토큰으로 로그인. 이어서 실행할 동작을 돌려줌 */
  startSession: (auth: AuthResult, method: LoginMethod) => Promise<(() => void) | undefined>;
  cancelPending: () => void;
  signOut: () => void;
};

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(INITIAL);
  const [pendingPart, setPendingPart] = useState<Part>();
  const pending = useRef<(() => void) | undefined>(undefined);

  const set: Store['set'] = (patch) =>
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));

  const [ready, setReady] = useState(false);

  const reset = () =>
    setState((s) => ({
      ...INITIAL,
      lastLogin: s.lastLogin,
      interestCars: s.interestCars,
      viewMode: s.viewMode,
      tapLevel: s.tapLevel,
      haptics: s.haptics,
      coachSeen: s.coachSeen,
    }));

  // 저장된 로그인 되살리기
  useEffect(() => {
    onSessionLost(() => {
      reset();
      toast.info('로그인이 풀렸어요. 다시 로그인해 주세요');
    });
    loadSession().then((s) => {
      if (s) {
        setState((prev) => ({ ...prev, loggedIn: true, lastLogin: s.method, memberId: s.member.id, nickname: s.member.nickname }));
        // 다른 기기에서 바꾼 내용 반영. 실패하면 저장된 값 그대로 씀
        Promise.all([getMe(), pullInterestCars()]).then(
          ([me, interestCars]) => {
            if (getSession()?.member.id === me.id) setState((prev) => ({ ...prev, nickname: me.nickname, interestCars }));
          },
          () => {},
        );
      }
      setReady(true);
    });
  }, []);

  const cancelPending = () => {
    pending.current = undefined;
  };

  const requireLogin: Store['requireLogin'] = (action, part) => {
    if (state.loggedIn) {
      action();
      return;
    }
    pending.current = action;
    setPendingPart(part);
    router.push('/login-sheet');
  };

  const signIn: Store['signIn'] = (method) => {
    set({ loggedIn: true, lastLogin: method });
    const action = pending.current;
    pending.current = undefined;
    return action;
  };

  const startSession: Store['startSession'] = async (auth, method) => {
    // 가입·로그인 응답에 member 가 없으면 한 번 더 조회
    await saveSession({ ...auth, method, member: auth.member ?? { id: 0, nickname: '' } });
    try {
      const member = auth.member ?? (await getMe());
      await saveSession({ accessToken: auth.accessToken, refreshToken: auth.refreshToken, method, member: { id: member.id, nickname: member.nickname } });
      set({ memberId: member.id, nickname: member.nickname });
    } catch (e) {
      await saveSession(null);
      throw e;
    }
    // 새 회원은 기기에서 고른 관심 차종을 올리고, 기존 회원은 서버 값을 씀
    if (auth.isNewMember) pushInterestCars(state.interestCars).catch(() => {});
    else pullInterestCars().then((interestCars) => set({ interestCars }), () => {});
    return signIn(method);
  };

  const signOut = () => {
    const session = getSession();
    if (session) {
      // 서버 세션 정리는 실패해도 기기에서는 로그아웃
      logout(session.refreshToken).catch(() => {});
      saveSession(null).catch(() => {});
    }
    queryClient.removeQueries({ queryKey: ['feed'] });
    reset();
  };

  if (!ready) return null;

  return (
    <Ctx.Provider value={{ ...state, set, requireLogin, pendingPart, signIn, startSession, cancelPending, signOut }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
