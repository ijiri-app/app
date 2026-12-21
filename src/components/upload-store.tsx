import { createContext, useContext, useState, type ReactNode } from 'react';

import type { Car, Part } from '@/data/mock';

export type CropState = { scale: number; x: number; y: number; rotation: number };
export type PlateMask = { mode: 'blur' | 'logo'; x: number; y: number; w: number; h: number } | null;

/** ratio: 원본 가로/세로 (사진이 로드되면 채워짐), plate: undefined = 아직 안 건드림(기본 박스), null = 번호판 없음 */
export type UploadPhoto = { id: string; uri: string; crop: CropState; ratio?: number; plate?: PlateMask };

export const INITIAL_CROP: CropState = { scale: 1, x: 0, y: 0, rotation: 0 };

export type UploadDraft = {
  car: Car | null;
  year: string;
  parts: Part[];
  style: string;
  title: string;
  body: string;
  /** 입력한 그대로의 문자열. 올릴 때 parseTags 로 나눔 */
  tags: string;
};

const EMPTY_DRAFT: UploadDraft = { car: null, year: '', parts: [], style: '', title: '', body: '', tags: '' };

export const parseTags = (text: string) => [...new Set(text.split(/[\s,#]+/).filter(Boolean))];

type Store = {
  draft: UploadDraft;
  setDraft: (patch: Partial<UploadDraft>) => void;
  photos: UploadPhoto[];
  setPhotos: (p: UploadPhoto[]) => void;
  update: (id: string, patch: Partial<UploadPhoto>) => void;
};

const Ctx = createContext<Store | null>(null);

// 업로드 플로우(pick → crop → plate → car → tag → details) 동안 사진, 편집 상태, 글 내용를 보관
export function UploadProvider({ children }: { children: ReactNode }) {
  const [photos, setPhotos] = useState<UploadPhoto[]>([]);
  const [draft, setDraftState] = useState(EMPTY_DRAFT);
  const setDraft = (patch: Partial<UploadDraft>) => setDraftState((d) => ({ ...d, ...patch }));
  const update = (id: string, patch: Partial<UploadPhoto>) =>
    setPhotos((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  return <Ctx.Provider value={{ draft, setDraft, photos, setPhotos, update }}>{children}</Ctx.Provider>;
}

export function useUpload() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUpload must be used inside UploadProvider');
  return v;
}
