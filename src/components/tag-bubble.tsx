import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { PhotoTag } from '@/data/mock';

const H = 32;

// 사진 위 부품 말풍선. 사진 밖으로 나가지 않게 자기 너비를 재서 안쪽으로 밀어 넣음
export function TagBubble({
  tag,
  frameW,
  frameH,
  onPress,
}: {
  tag: PhotoTag;
  frameW: number;
  frameH: number;
  onPress?: () => void;
}) {
  const [w, setW] = useState(0);
  const left = Math.max(8, Math.min(frameW - w - 8, tag.x * frameW - w / 2));
  const top = Math.max(8, Math.min(frameH - H - 8, tag.y * frameH - H / 2));
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ position: 'absolute', left, top, opacity: w ? 1 : 0 }}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        hitSlop={6}
        className="h-8 items-center justify-center rounded-2xl bg-[rgba(24,27,32,0.72)] px-3 active:opacity-80"
        style={{ boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.35)' }}>
        <Text className="font-sans-semibold text-[13px] text-onAccent" numberOfLines={1}>
          {tag.part.name}
        </Text>
      </Pressable>
    </View>
  );
}
