// TODO: API 연동 전 목업 데이터 (Figma "07 Feed" 카드 기준)
export type FeedPost = {
  id: string;
  year: number;
  car: string;
  partCount: number;
  image: number;
  authorId: string;
  /** 카드 이미지 높이 (Figma: 대부분 176, 일부 181) */
  imageHeight: number;
};

const BASE: Omit<FeedPost, 'id'>[] = [
  { year: 2023, car: '아반떼 N', partCount: 5, image: require('@/assets/mock/feed-1.jpg'), imageHeight: 181, authorId: 'avante.n.blue' },
  { year: 2017, car: 'M4', partCount: 7, image: require('@/assets/mock/feed-2.jpg'), imageHeight: 181, authorId: 'j._.hyuxg' },
  { year: 2008, car: 'M3', partCount: 14, image: require('@/assets/mock/feed-3.jpg'), imageHeight: 181, authorId: 'avante_ad_sport' },
  { year: 2021, car: '쏘나타', partCount: 32, image: require('@/assets/mock/feed-4.jpg'), imageHeight: 181, authorId: 'j._.hyuxg' },
  { year: 2013, car: '에쿠스', partCount: 19, image: require('@/assets/mock/feed-5.jpg'), imageHeight: 181, authorId: 'cn7.daily' },
  { year: 2011, car: '제네시스 쿠페', partCount: 9, image: require('@/assets/mock/feed-6.jpg'), imageHeight: 181, authorId: 'avante_ad_sport' },
  { year: 2021, car: '아반떼 N', partCount: 3, image: require('@/assets/mock/feed-7.jpg'), imageHeight: 181, authorId: 'cn7.daily' },
  { year: 2013, car: '제네시스 쿠페', partCount: 23, image: require('@/assets/mock/feed-8.jpg'), imageHeight: 181, authorId: 'avante.n.blue' },
];

export const FEED_POSTS: FeedPost[] = Array.from({ length: 24 }, (_, i) => ({
  ...BASE[i % BASE.length],
  id: `mock-${i + 1}`,
}));

export const STYLE_TAGS = ['전체', '데일리', '서킷', '스탠스', '순정룩'];

export type Part = {
  id: string;
  name: string;
  category: 'ext' | 'int' | 'pwr' | 'und';
  /** 휠, 배기 같은 세부 종류 */
  kind?: string;
  brand?: string;
  image?: number;
};
/** 사진 위 부품 위치. x/y 는 사진 크기에 대한 비율(0~1) */
export type PhotoTag = { part: Part; x: number; y: number };

export const POST_DETAIL = {
  author: { id: 'j._.hyuxg', nickname: 'j._.hyuxg', avatar: require('@/assets/mock/avatar-1.jpg') },
  car: '쏘나타',
  year: 2021,
  style: 'VIP',
  daysAgo: 3,
  title: '논산 PONY카페벙 개인샷',
  body: '언제봐도 포스 멋있는 주형이차📸\n조사장님 나이스샷~!',
  tags: ['sonata', 'airsuspension', 'airsus', '에어서스펜션', '에어서스'],
  likes: 0,
  comments: 0,
  images: [
    require('@/assets/mock/feed-4.jpg'),
    require('@/assets/mock/post-2.jpg'),
    require('@/assets/mock/post-3.jpg'),
  ],
  partCount: 32,
  parts: [
    { id: 'front-lip', name: '프론트 립', category: 'ext' },
    { id: 'garcon', name: '가르송 방향제', category: 'int' },
    { id: 'methanol', name: '메탄킷', category: 'pwr' },
    { id: '24g-turbo', name: '24G 터보', category: 'pwr' },
    { id: 'jun-fitted', name: 'JUN-FITTED 에어서스', category: 'und' },
    { id: 'work-wheel', name: 'Work 휠', category: 'und' },
  ] as Part[],
  // 사진별 부품 위치 (images 와 같은 순서)
  photoTags: [
    [
      { part: { id: 'front-lip', name: '프론트 립', category: 'ext' }, x: 0.3, y: 0.72 },
      { part: { id: 'work-wheel', name: 'Work 휠', category: 'und' }, x: 0.88, y: 0.64 },
      { part: { id: 'jun-fitted', name: 'JUN-FITTED 에어서스', category: 'und' }, x: 0.6, y: 0.45 },
    ],
    [],
    [],
  ] as PhotoTag[][],
};

export const RECENT_MEMBERS = [
  { id: 'avante.n.blue', nickname: 'avante.n.blue', meta: '아반떼 N · 2022 · 데일리', avatar: require('@/assets/mock/avatar-2.jpg') },
  { id: 'cn7.daily', nickname: 'cn7.daily', meta: '아반떼 N · 2023 · 스탠스', avatar: require('@/assets/mock/avatar-3.jpg') },
  { id: 'avante_ad_sport', nickname: 'avante_ad_sport', meta: '아반떼 스포츠 · 2016 · 서킷', avatar: require('@/assets/mock/avatar-4.jpg') },
];

export const RECENT_KEYWORDS = ['TE37', '네오테크 네오 스트릿'];

export const POPULAR_PARTS = [
  { id: 'rays-te37', name: 'RAYS TE37', type: '휠' },
  { id: 'storm-spring', name: 'STORM 다운스프링', type: '코일오버' },
  { id: 'neotech-nf6p', name: 'Neotech NF 6P', type: '브레이크' },
  { id: 'maintec-exhaust', name: 'MAINTEC 배기', type: '배기' },
  { id: 'bbs-zr', name: 'BBS ZR', type: '휠' },
];

export type SearchResult =
  | { kind: 'car'; id: string; title: string; image: number; imageHeight?: number }
  | { kind: 'part'; id: string; title: string; image: number };

export const SEARCH_RESULTS: SearchResult[] = [
  { kind: 'car', id: 'mock-7', title: '2021•아반떼 N', image: require('@/assets/mock/feed-7.jpg') },
  { kind: 'part', id: 'te37-saga-s-plus', title: 'TE37 SAGA S-plus', image: require('@/assets/mock/part-1.jpg') },
  { kind: 'part', id: 'te37-sl', title: 'TE37 SL', image: require('@/assets/mock/part-2.jpg') },
  { kind: 'part', id: 'te37-saga-sl-mspec', title: 'TE37 SAGA SL M-SPEC', image: require('@/assets/mock/part-3.jpg') },
  { kind: 'part', id: 'te37-ultra', title: 'TE37 ULTRA', image: require('@/assets/mock/part-4.jpg') },
  { kind: 'car', id: 'mock-4', title: '2021•쏘나타', image: require('@/assets/mock/feed-4.jpg') },
  { kind: 'car', id: 'mock-8', title: '2013•제네시스 쿠페', image: require('@/assets/mock/feed-8.jpg') },
  { kind: 'part', id: 'te37-sonic', title: 'TE37 SONIC', image: require('@/assets/mock/part-5.jpg') },
  { kind: 'part', id: 'te37-xt', title: 'TE37 XT', image: require('@/assets/mock/part-6.jpg') },
];

export type Car = { id: string; brand: string; name: string };

// 부품 검색·상세용
export const PART_CATALOG: Part[] = [
  { id: 'rays-te37', name: 'RAYS TE37', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-1.jpg') },
  { id: 'te37-saga-s-plus', name: 'TE37 SAGA S-plus', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-1.jpg') },
  { id: 'te37-sl', name: 'TE37 SL', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-2.jpg') },
  { id: 'te37-saga-sl-mspec', name: 'TE37 SAGA SL M-SPEC', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-3.jpg') },
  { id: 'te37-ultra', name: 'TE37 ULTRA', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-4.jpg') },
  { id: 'te37-sonic', name: 'TE37 SONIC', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-5.jpg') },
  { id: 'te37-xt', name: 'TE37 XT', category: 'und', kind: '휠', brand: 'RAYS', image: require('@/assets/mock/part-6.jpg') },
  { id: 'storm-spring', name: 'STORM 다운스프링', category: 'und', kind: '서스펜션', brand: 'STORM' },
  { id: 'neotech-nf6p', name: 'Neotech NF 6P', category: 'und', kind: '브레이크', brand: 'Neotech' },
  { id: 'bbs-zr', name: 'BBS ZR', category: 'und', kind: '휠', brand: 'BBS' },
  { id: 'jun-fitted', name: 'JUN-FITTED 에어서스', category: 'und', kind: '서스펜션', brand: 'JUN-FITTED' },
  { id: 'work-wheel', name: 'Work 휠', category: 'und', kind: '휠', brand: 'Work' },
  { id: 'maintec-exhaust', name: 'MAINTEC 배기', category: 'pwr', kind: '배기', brand: 'MAINTEC' },
  { id: 'methanol', name: '메탄킷', category: 'pwr', kind: '메탄킷' },
  { id: '24g-turbo', name: '24G 터보', category: 'pwr', kind: '터보' },
  { id: 'front-lip', name: '프론트 립', category: 'ext', kind: '프론트 립' },
  { id: 'garcon', name: '가르송 방향제', category: 'int', kind: '방향제', brand: '가르송' },
];

/** 차고에 있는 차. id 는 @차량ID */
export type GarageCar = {
  id: string;
  ownerId: string;
  brand: string;
  name: string;
  gen: string;
  year: string;
  owned: boolean;
  image?: number;
};

export const MEMBERS = [POST_DETAIL.author, ...RECENT_MEMBERS].map(({ id, nickname, avatar }) => ({ id, nickname, avatar }));
export type Member = (typeof MEMBERS)[number];

export const GARAGE_CARS: GarageCar[] = [
  { id: 'avante.n.blue', ownerId: 'avante.n.blue', brand: '현대', name: '아반떼 N', gen: 'CN7', year: '2023', owned: true, image: require('@/assets/mock/feed-1.jpg') },
  { id: 'old.coupe', ownerId: 'avante.n.blue', brand: '현대', name: '제네시스 쿠페', gen: 'BK', year: '2013', owned: false, image: require('@/assets/mock/feed-8.jpg') },
  { id: 'sonata.air', ownerId: 'j._.hyuxg', brand: '현대', name: '쏘나타', gen: 'DN8', year: '2021', owned: true, image: require('@/assets/mock/feed-4.jpg') },
  { id: 'cn7.daily', ownerId: 'cn7.daily', brand: '현대', name: '아반떼 N', gen: 'CN7', year: '2021', owned: true, image: require('@/assets/mock/feed-7.jpg') },
  { id: 'm3.e90', ownerId: 'avante_ad_sport', brand: 'BMW', name: 'M3', gen: 'E90', year: '2008', owned: true, image: require('@/assets/mock/feed-3.jpg') },
];

export type CarModel = {
  brand: string;
  name: string;
  meta?: string;
  gens: { code: string; years: string; meta?: string }[];
  trims: { name: string; meta?: string }[];
};
export const CAR_MODELS: CarModel[] = [
  {
    brand: '현대',
    name: '아반떼',
    meta: '아반떼 N, N 라인 포함',
    gens: [
      { code: 'CN7', years: '2020~', meta: '7세대' },
      { code: 'AD', years: '2015~2020', meta: '6세대' },
    ],
    trims: [{ name: 'N', meta: '2.0 터보' }, { name: 'N 라인', meta: 'N과 다른 차예요' }, { name: '인스퍼레이션' }, { name: '모던' }],
  },
  {
    brand: 'BMW',
    name: '3시리즈',
    meta: 'M3, M340i 등 트림 구분',
    gens: [
      { code: 'G20', years: '2019~', meta: '7세대' },
      { code: 'F30', years: '2012~2019', meta: '6세대' },
    ],
    trims: [{ name: 'M3' }, { name: 'M340i' }, { name: '320i' }],
  },
  { brand: '토요타', name: 'GR86', gens: [{ code: 'ZN8', years: '2021~', meta: '2세대' }], trims: [] },
  {
    brand: '폭스바겐',
    name: '골프',
    meta: 'GTI, R 등 트림 구분',
    gens: [
      { code: 'Mk8', years: '2019~', meta: '8세대' },
      { code: 'Mk7', years: '2012~2019', meta: '7세대' },
    ],
    trims: [{ name: 'GTI' }, { name: 'R' }, { name: 'TDI' }],
  },
];
