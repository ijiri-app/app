import { Text, View } from 'react-native';

import { Chips } from '@/components/chips';
import { TextField } from '@/components/text-field';
import { parseTags } from '@/components/upload-store';
import { STYLE_TAGS } from '@/data/mock';

const STYLES = STYLE_TAGS.filter((s) => s !== '전체');

export type PostText = { style: string; title: string; body: string; tags: string };

export const postTextReady = (v: PostText) => v.title.trim().length > 0 && !!v.style;

// 빌드 방향·제목·이야기·해시태그 (올리기 마지막 단계 / 게시물 수정)
export function PostFields({ value, onChange }: { value: PostText; onChange: (p: Partial<PostText>) => void }) {
  const tags = parseTags(value.tags);
  return (
    <View className="gap-6">
      <View className="gap-2">
        <Text className="px-5 font-sans text-[15px] text-text3">빌드 방향</Text>
        <Chips items={STYLES} value={value.style} onChange={(style) => onChange({ style })} />
      </View>
      <View className="gap-6 px-5">
        <TextField
          label="제목"
          value={value.title}
          onChangeText={(title) => onChange({ title })}
          placeholder="어떤 사진인가요?"
          maxLength={40}
        />
        <TextField
          label="이야기 (선택)"
          value={value.body}
          onChangeText={(body) => onChange({ body })}
          placeholder="세팅하면서 고민한 점이나 느낀 점을 적어 주세요"
          multiline
          maxLength={1000}
        />
        <TextField
          label="해시태그 (선택)"
          value={value.tags}
          onChangeText={(v) => onChange({ tags: v })}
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
    </View>
  );
}
