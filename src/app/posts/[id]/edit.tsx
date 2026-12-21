import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useApp } from '@/components/app-store';
import { EmptyState } from '@/components/menu';
import { PostFields, postTextReady, type PostText } from '@/components/post-fields';
import { ScreenHeader } from '@/components/screen-header';
import { toast } from '@/components/toast';
import { parseTags } from '@/components/upload-store';

export default function PostEdit() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { posts, set } = useApp();
  const post = posts.find((p) => p.id === id);
  const [text, setText] = useState<PostText>({
    style: post?.style ?? '',
    title: post?.title ?? '',
    body: post?.body ?? '',
    tags: post?.tags.join(' ') ?? '',
  });

  const save = () => {
    set((s) => ({
      posts: s.posts.map((p) =>
        p.id === id
          ? { ...p, style: text.style, title: text.title.trim(), body: text.body.trim(), tags: parseTags(text.tags) }
          : p,
      ),
    }));
    router.back();
    toast.success('게시물을 고쳤어요');
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-bg">
      <View className="pt-2">
        <ScreenHeader title="게시물 수정" onNext={post && save} nextLabel="저장" nextEnabled={postTextReady(text)} />
      </View>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="pb-10 pt-6" keyboardShouldPersistTaps="handled">
          {post ? (
            <PostFields value={text} onChange={(p) => setText((t) => ({ ...t, ...p }))} />
          ) : (
            <EmptyState title="내 게시물만 고칠 수 있어요" />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
