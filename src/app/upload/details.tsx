import { router } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chips } from '@/components/chips';
import { Cta } from '@/components/cta';
import { TextField } from '@/components/text-field';
import { UploadHeader } from '@/components/upload-header';
import { parseTags, useUpload } from '@/components/upload-store';
import { STYLE_TAGS } from '@/data/mock';

const STYLES = STYLE_TAGS.filter((s) => s !== '전체');

// Figma 시안 없음 — 가입 폼과 업로드 헤더 스타일을 따름
export default function UploadDetails() {
  const { photos, draft, setDraft } = useUpload();
  const tags = parseTags(draft.tags);
  const ready = draft.title.trim().length > 0 && !!draft.style;

  const submit = () => {
    // TODO: 게시글 등록 API (사진은 crop/plate 값을 적용해 만든 이미지로 올려야 함)
    router.dismissAll();
    router.replace('/upload/done');
  };

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <KeyboardAvoidingView
        keyboardVerticalOffset={12}
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View className="pt-2">
          <UploadHeader title="상세 입력" />
        </View>
        <ScrollView className="flex-1" contentContainerClassName="gap-6 pb-6 pt-5" keyboardShouldPersistTaps="handled">
          <Text className="px-5 font-sans text-[15px] text-text3">
            {[draft.car?.name, draft.year, `사진 ${photos.length}장`, `부품 ${draft.parts.length}개`].filter(Boolean).join(' · ')}
          </Text>
          <View className="gap-2">
            <Text className="px-5 font-sans text-[15px] text-text3">스타일</Text>
            <Chips items={STYLES} value={draft.style} onChange={(style) => setDraft({ style })} />
          </View>
          <View className="gap-6 px-5">
            <TextField
              label="제목"
              value={draft.title}
              onChangeText={(title) => setDraft({ title })}
              placeholder="어떤 사진인가요?"
              maxLength={40}
            />
            <TextField
              label="내용 (선택)"
              value={draft.body}
              onChangeText={(body) => setDraft({ body })}
              placeholder="차와 부품 이야기를 들려주세요"
              multiline
              maxLength={1000}
            />
            <TextField
              label="해시태그 (선택)"
              value={draft.tags}
              onChangeText={(v) => setDraft({ tags: v })}
              placeholder="띄어쓰기로 구분해요"
              autoCapitalize="none"
              autoCorrect={false}
              helper={
                tags.length > 0 && (
                  <Text className="font-sans text-[15px] text-accent">{tags.map((t) => `#${t}`).join(' ')}</Text>
                )
              }
            />
          </View>
        </ScrollView>
        <View className="px-5 pt-2">
          <Cta label="올리기" enabled={ready} onPress={submit} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
