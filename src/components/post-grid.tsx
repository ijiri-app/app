import { useWindowDimensions, View } from 'react-native';

import { FeedCard, type FeedItem } from '@/components/feed-card';

// 스크롤 화면 안에 넣는 2열 게시물 목록
export function PostGrid({ posts }: { posts: FeedItem[] }) {
  const { width } = useWindowDimensions();
  return (
    <View className="flex-row flex-wrap gap-3 px-5">
      {posts.map((p) => (
        <View key={p.id} style={{ width: Math.floor((width - 52) / 2) }}>
          <FeedCard post={p} />
        </View>
      ))}
    </View>
  );
}
