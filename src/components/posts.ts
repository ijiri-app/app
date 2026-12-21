import { ME, useApp, type MyPost } from '@/components/app-store';
import type { FeedItem } from '@/components/feed-card';
import type { UploadPhoto } from '@/components/upload-store';
import { FEED_POSTS, MEMBERS, POST_DETAIL, type Part, type PhotoTag } from '@/data/mock';

export type PostView = {
  id: string;
  mine: boolean;
  author: { id: string; nickname: string; avatar?: number | string };
  car: string;
  year: string;
  style: string;
  daysAgo: number;
  title: string;
  body: string;
  tags: string[];
  media: { image: number | string | UploadPhoto; tags: PhotoTag[] }[];
  parts: Part[];
  partCount: number;
  /** 서버에 아직 없는 기능이라 서버 글은 null */
  likes: number | null;
  comments: number | null;
};

export const uniqueParts = (photos: UploadPhoto[]) => [
  ...new Map(photos.flatMap((p) => p.tags ?? []).map((t) => [t.part.id, t.part])).values(),
];

export const toFeedItem = (p: MyPost): FeedItem => ({
  id: p.id,
  car: p.car,
  year: Number(p.year),
  authorId: ME,
  partCount: uniqueParts(p.photos).length,
  image: p.photos[0],
  imageHeight: 181,
});

/** 내 게시물 + 목업 피드. 차단한 사람 글은 뺌 */
export function useFeed(): FeedItem[] {
  const { posts, blocked } = useApp();
  return [...posts.map(toFeedItem), ...FEED_POSTS.filter((p) => !blocked.includes(p.authorId))];
}

export function usePost(id: string): PostView | null {
  const { posts, nickname } = useApp();
  const mine = posts.find((p) => p.id === id);
  if (mine) {
    const parts = uniqueParts(mine.photos);
    return {
      ...mine,
      mine: true,
      author: { id: ME, nickname },
      daysAgo: 0,
      media: mine.photos.map((image) => ({ image, tags: image.tags ?? [] })),
      parts,
      partCount: parts.length,
      likes: 0,
      comments: 0,
    };
  }
  // 서버 글은 useServerPost
  const item = FEED_POSTS.find((p) => p.id === id);
  if (!item) return null;
  const { images, photoTags, year, ...rest } = POST_DETAIL;
  // 목업 상세는 쏘나타 하나뿐이라, 다른 글은 피드 카드의 차·사진·작성자로 채움
  if (item.car !== POST_DETAIL.car) {
    const { id: authorId, nickname: name, avatar } = MEMBERS.find((m) => m.id === item.authorId) ?? POST_DETAIL.author;
    return {
      ...rest,
      id,
      mine: false,
      author: { id: authorId, nickname: name, avatar },
      car: item.car,
      year: String(item.year),
      style: '데일리',
      title: `${item.year} ${item.car}`,
      body: '',
      tags: [],
      partCount: rest.parts.length,
      media: [{ image: item.image, tags: photoTags[0].filter((t) => t.part.id === 'work-wheel').map((t) => ({ ...t, x: 0.6 })) }],
    };
  }
  return { ...rest, id, mine: false, year: String(year), media: images.map((image, k) => ({ image, tags: photoTags[k] ?? [] })) };
}

export function useMember(id: string) {
  const { nickname } = useApp();
  if (id === ME) return { id: ME, nickname, avatar: undefined };
  return MEMBERS.find((m) => m.id === id) ?? null;
}
