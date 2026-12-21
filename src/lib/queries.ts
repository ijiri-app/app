import { QueryClient, queryOptions, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import type { FeedItem } from '@/components/feed-card';
import type { PostView } from '@/components/posts';
import type { Car, Part } from '@/data/mock';
import { api, ApiError } from '@/lib/api';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // 없는 글·권한 오류는 다시 물어도 같음
      retry: (n, e) => n < 2 && e instanceof ApiError && (e.code === 'NETWORK' || e.status >= 500),
    },
  },
});

/** 서버의 빌드 방향 4종 */
export const BUILD_STYLES = { DAILY: '데일리', CIRCUIT: '서킷', STANCE: '스탠스', OEM_LOOK: '순정룩' } as const;
type BuildStyle = keyof typeof BUILD_STYLES;

const CATEGORY = { EXTERIOR: 'ext', INTERIOR: 'int', POWERTRAIN: 'pwr', CHASSIS: 'und' } as const;

// 차종

const carModels = queryOptions({
  queryKey: ['car-models'],
  staleTime: Infinity,
  queryFn: async (): Promise<Car[]> => {
    const { items } = await api<{ items: { id: number; brand: string; name: string }[] }>('/car-models');
    return items.map((m) => ({ id: String(m.id), brand: m.brand, name: m.name }));
  },
});
export const useCarModels = () => useQuery(carModels);

export async function pushInterestCars(names: string[]) {
  const models = await queryClient.fetchQuery(carModels);
  const carModelIds = names.flatMap((n) => models.find((m) => m.name === n)?.id ?? []).map(Number);
  await api('/members/me/interest-cars', { method: 'PUT', body: { carModelIds } });
}
export async function pullInterestCars() {
  const { items } = await api<{ items: { name: string }[] }>('/members/me/interest-cars');
  return items.map((c) => c.name);
}

// 피드

type Card = {
  postId: number;
  thumbnailUrl?: string;
  carModelName?: string;
  year: number;
  partCount: number;
};

/** car: 피드 탭의 차종 이름. 없으면 관심 차종 전체(관심 차종도 없으면 모든 글) */
export function useServerFeed({
  car,
  style,
  interestCars,
  memberId,
}: {
  car?: string;
  style?: BuildStyle;
  interestCars: string[];
  memberId?: number;
}) {
  const { data: models, error: modelsError, refetch: refetchModels } = useCarModels();
  const idOf = (name: string) => models?.find((m) => m.name === name)?.id;
  const carModelId = car && idOf(car);
  // 로그인하면 서버가 저장된 관심 차종을 씀
  const carModelIds = car || memberId ? '' : interestCars.flatMap((n) => idOf(n) ?? []).join(',');
  const needsModels = !!car || (!memberId && interestCars.length > 0);

  const query = useInfiniteQuery({
    queryKey: ['feed', memberId, carModelId, carModelIds, style],
    enabled: !needsModels || !!models,
    initialPageParam: '',
    queryFn: ({ pageParam }) => {
      const params = Object.entries({ carModelId, carModelIds, buildStyle: style, cursor: pageParam, size: '20' });
      const q = params.flatMap(([k, v]) => (v ? `${k}=${encodeURIComponent(v)}` : [])).join('&');
      return api<{ items: Card[]; nextCursor?: string | null }>(`/feed?${q}`);
    },
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const posts: FeedItem[] = (query.data?.pages ?? []).flatMap((p) =>
    p.items.map((c) => ({
      id: String(c.postId),
      year: c.year,
      car: c.carModelName ?? '',
      partCount: c.partCount,
      image: c.thumbnailUrl ?? '',
      imageHeight: 181,
      authorId: '',
    })),
  );
  const refresh = () => (needsModels && !models ? refetchModels() : query.refetch());
  return { ...query, posts, error: needsModels && !models ? modelsError : query.error, refresh };
}

// 게시물 상세

type PostDetail = {
  id: number;
  author?: { id: number; nickname: string; profileImageUrl?: string };
  car: { carModelName: string; year: number; buildStyle: BuildStyle };
  content?: string;
  images: { url: string; tags: { postPartId: number; x: number; y: number }[] }[];
  parts: { postPartId: number; partId: number; category: keyof typeof CATEGORY; brandName?: string; partName?: string }[];
  isMine: boolean;
  createdAt: string;
};

/** 단일 부품 조회 API 가 없어서, 게시물에서 본 부품을 부품 화면이 쓸 수 있게 기억해 둠 */
export const seenParts = new Map<string, Part>();

function toPostView(p: PostDetail): PostView {
  const parts = new Map<number, Part>();
  for (const x of p.parts) {
    const part: Part = {
      id: String(x.partId),
      name: [x.brandName, x.partName].filter(Boolean).join(' '),
      category: CATEGORY[x.category],
      brand: x.brandName ?? undefined,
    };
    parts.set(x.postPartId, part);
    seenParts.set(part.id, part);
  }
  // 서버 시간은 한국 시간인데 시간대 표시가 없음
  const created = Date.parse(/(Z|[+-]\d\d:\d\d)$/.test(p.createdAt) ? p.createdAt : `${p.createdAt}+09:00`);
  return {
    id: String(p.id),
    // 수정·삭제는 아직 앱에만 있는 글 기준이라 서버 글에는 열지 않음
    mine: false,
    author: {
      id: String(p.author?.id ?? ''),
      nickname: p.author?.nickname ?? '탈퇴한 사용자',
      avatar: p.author?.profileImageUrl ?? undefined,
    },
    car: p.car.carModelName,
    year: String(p.car.year),
    style: BUILD_STYLES[p.car.buildStyle],
    daysAgo: Math.max(0, Math.floor((Date.now() - created) / 86_400_000)),
    title: '',
    body: p.content ?? '',
    tags: [],
    media: p.images.map((i) => ({
      image: i.url,
      tags: i.tags.flatMap((t) => {
        const part = parts.get(t.postPartId);
        return part ? [{ part, x: t.x, y: t.y }] : [];
      }),
    })),
    parts: [...parts.values()],
    partCount: parts.size,
    likes: null,
    comments: null,
  };
}

/** 서버 글만 조회 (서버 ID 는 숫자, 앱 안의 글과 예시는 아님) */
export function useServerPost(id: string, memberId?: number) {
  return useQuery({
    queryKey: ['post', id, memberId],
    enabled: /^\d+$/.test(id),
    queryFn: async () => toPostView(await api<PostDetail>(`/posts/${id}`)),
  });
}
