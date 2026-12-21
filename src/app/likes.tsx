import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { EmptyState } from '@/components/menu';
import { PostGrid } from '@/components/post-grid';
import { useFeed } from '@/components/posts';
import { ScreenHeader } from '@/components/screen-header';

// 디자인 "좋아요한 게시물"
export default function Likes() {
  const { likes } = useApp();
  const feed = useFeed();
  // 최근에 누른 순서
  const posts = likes.flatMap((id) => feed.find((p) => p.id === id) ?? []).reverse();

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="좋아요한 게시물" />
      </View>
      <ScrollView contentContainerClassName="pb-14 pt-6">
        {posts.length === 0 ? (
          <EmptyState title="아직 좋아요한 게시물이 없어요">마음에 드는 글에서 하트를 눌러 보세요</EmptyState>
        ) : (
          <PostGrid posts={posts} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
