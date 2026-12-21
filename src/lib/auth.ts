import { api } from '@/lib/api';

export type AuthResult = {
  accessToken: string;
  refreshToken: string;
  isNewMember?: boolean;
  member?: { id: number; nickname: string };
};

const post = <T = void>(path: string, body: unknown) => api<T>(path, { method: 'POST', body });

export const login = (email: string, password: string) => post<AuthResult>('/auth/login/email', { email, password });
export const sendSignupCode = (email: string) => post('/auth/email/send-code', { email });
export const verifySignupCode = (email: string, code: string) =>
  post<{ verificationToken: string }>('/auth/email/verify-code', { email, code });
export const signup = (body: { email: string; password: string; nickname: string; verificationToken: string }) =>
  // 화면에서 필수 약관 3개를 모두 체크해야 부를 수 있음
  post<AuthResult>('/auth/signup', { ...body, agreements: { age14: true, terms: true, privacy: true } });
export const sendResetCode = (email: string) => post('/auth/password/reset/code', { email });
export const resetPassword = (email: string, code: string, newPassword: string) =>
  post('/auth/password/reset', { email, code, newPassword });
export const logout = (refreshToken: string) => post('/auth/logout', { refreshToken });
export const getMe = () => api<{ id: number; nickname: string }>('/members/me');
export const updateNickname = (nickname: string) => api('/members/me', { method: 'PATCH', body: { nickname } });
export const withdraw = () => api('/members/me', { method: 'DELETE' });

/** 가입·재설정 단계 사이에 넘기는 값. 화면 주소에 남지 않게 메모리에만 둠 */
export const flow: { verificationToken?: string; resetCode?: string } = {};
