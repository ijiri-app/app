import * as SecureStore from 'expo-secure-store';

// 게이트웨이 주소 하나만 씀. 다른 서버로 붙일 때는 .env.local 의 EXPO_PUBLIC_API_URL
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.ijiri.net';
const TIMEOUT_MS = 15_000;
const SESSION_KEY = 'session';

export type Session = {
  accessToken: string;
  refreshToken: string;
  method: 'kakao' | 'google' | 'email';
  member: { id: number; nickname: string };
};

/** 서버 오류({ code, message, result })나 연결 실패(code: NETWORK) */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly status = 0,
    readonly result?: { remainingAttempts?: number; retryAfterSeconds?: number },
  ) {
    super(code);
    this.name = 'ApiError';
  }
}

let session: Session | null = null;
let refreshing: Promise<boolean> | null = null;
let onLost: () => void = () => {};

export const getSession = () => session;
/** 리프레시 토큰까지 만료돼 로그인이 풀렸을 때 */
export const onSessionLost = (cb: () => void) => {
  onLost = cb;
};

export async function loadSession() {
  try {
    const saved = await SecureStore.getItemAsync(SESSION_KEY);
    session = saved ? (JSON.parse(saved) as Session) : null;
  } catch {
    session = null;
  }
  return session;
}

export async function saveSession(next: Session | null) {
  session = next;
  if (next) await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(next));
  else await SecureStore.deleteItemAsync(SESSION_KEY);
}

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown };

async function send<T>(path: string, { method = 'GET', body }: Options, token?: string): Promise<T> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let status: number;
  let text: string;
  try {
    const res = await fetch(BASE_URL + path, {
      method,
      // 서버가 웹용 쿠키도 내려 주는데, 앱은 토큰 헤더만 씀
      credentials: 'omit',
      signal: abort.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    status = res.status;
    text = await res.text();
  } catch {
    throw new ApiError('NETWORK');
  } finally {
    clearTimeout(timer);
  }

  let json: { code?: string; result?: unknown } = {};
  try {
    if (text) json = JSON.parse(text);
  } catch {
    // 점검 페이지처럼 JSON 이 아닌 응답
    throw new ApiError('SERVICE_UNAVAILABLE', status);
  }
  if (status < 200 || status >= 300) {
    throw new ApiError(json.code ?? 'UNKNOWN', status, json.result as ApiError['result']);
  }
  return json.result as T;
}

/** 새 토큰을 받았으면 true. 연결 실패는 그대로 던져서 로그인을 풀지 않음 */
async function refresh(): Promise<boolean> {
  const old = session;
  if (!old) return false;
  try {
    const t = await send<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
      method: 'POST',
      body: { refreshToken: old.refreshToken },
    });
    // 기다리는 사이 로그아웃했으면 되살리지 않음
    if (session !== old) return false;
    await saveSession({ ...old, accessToken: t.accessToken, refreshToken: t.refreshToken });
    return true;
  } catch (e) {
    if (e instanceof ApiError && e.code === 'INVALID_REFRESH_TOKEN') {
      if (session === old) {
        await saveSession(null);
        onLost();
      }
      return false;
    }
    throw e;
  }
}

export async function api<T = void>(path: string, options: Options = {}): Promise<T> {
  const token = session?.accessToken;
  try {
    return await send<T>(path, options, token);
  } catch (e) {
    if (!(e instanceof ApiError) || e.code !== 'UNAUTHORIZED' || !token) throw e;
    // 다른 요청이 이미 새 토큰을 받아 뒀으면 바로 재시도. 갱신은 동시에 한 번만
    if (session?.accessToken === token) {
      refreshing ??= refresh().finally(() => {
        refreshing = null;
      });
      if (!(await refreshing)) throw e;
    }
    if (!session) throw e;
    return send<T>(path, options, session.accessToken);
  }
}

const TEXT: Record<string, string> = {
  NETWORK: '인터넷 연결을 확인해 주세요',
  INVALID_CREDENTIALS: '이메일이나 비밀번호가 맞지 않아요',
  NICKNAME_ALREADY_EXISTS: '이미 쓰고 있는 닉네임이에요',
  EMAIL_ALREADY_EXISTS: '이미 가입한 이메일이에요',
  MEMBER_SUSPENDED: '이용이 정지된 계정이에요',
  MEMBER_WITHDRAWN: '탈퇴한 계정이에요. 30일 뒤에 다시 가입할 수 있어요',
  EMAIL_SEND_FAILED: '메일을 보내지 못했어요. 잠시 뒤에 다시 해 주세요',
  VALIDATION_FAILED: '입력한 내용을 다시 확인해 주세요',
  UNAUTHORIZED: '다시 로그인해 주세요',
  NOT_FOUND: '없거나 지워진 내용이에요',
};

const wait = (seconds?: number) =>
  !seconds ? '잠시 뒤에' : seconds < 60 ? `${seconds}초 뒤에` : `${Math.ceil(seconds / 60)}분 뒤에`;

/** 서버 message 는 보여 주지 않고 code 로 문구를 고름 */
export function errorText(e: unknown): string {
  if (e instanceof ApiError) {
    const { code, result } = e;
    if (code === 'TOO_MANY_REQUESTS') return `요청이 너무 많아요. ${wait(result?.retryAfterSeconds)} 다시 해 주세요`;
    if (code === 'ACCOUNT_LOCKED') return `여러 번 틀려서 잠겼어요. ${wait(result?.retryAfterSeconds)} 다시 해 주세요`;
    if (code === 'INVALID_VERIFICATION_CODE') {
      const left = result?.remainingAttempts;
      return left ? `코드가 맞지 않아요. ${left}번 더 해 볼 수 있어요` : '코드가 맞지 않거나 만료됐어요. 다시 받아 주세요';
    }
    if (TEXT[code]) return TEXT[code];
  }
  return '문제가 생겼어요. 잠시 뒤에 다시 해 주세요';
}
