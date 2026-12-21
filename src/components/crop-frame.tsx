import { Image } from 'expo-image';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { coverSize, CropImage } from '@/components/crop-image';
import type { CropState } from '@/components/upload-store';

// 3:4 프레임 안에서 끌기/핀치로 위치 조정
export function CropFrame({
  uri,
  ratio,
  width,
  crop,
  onChange,
  onRatio,
}: {
  uri: string;
  ratio?: number;
  width: number;
  crop: CropState;
  onChange: (c: CropState) => void;
  onRatio: (ratio: number) => void;
}) {
  const { frameH: height, bw, bh } = coverSize(ratio, width, crop.rotation);
  const scale = useSharedValue(crop.scale);
  const x = useSharedValue(crop.x);
  const y = useSharedValue(crop.y);
  const startScale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  // 사진 전환/리셋/회전 시 외부 값 반영
  useEffect(() => {
    scale.set(crop.scale);
    x.set(crop.x);
    y.set(crop.y);
  }, [crop.scale, crop.x, crop.y, scale, x, y]);

  // 사진이 프레임 밖으로 밀려 빈 곳이 보이지 않게 제한
  const place = (nx: number, ny: number) => {
    'worklet';
    const maxX = (bw * scale.get() - width) / 2;
    const maxY = (bh * scale.get() - height) / 2;
    x.set(Math.max(-maxX, Math.min(maxX, nx)));
    y.set(Math.max(-maxY, Math.min(maxY, ny)));
  };

  const commit = () => {
    'worklet';
    scheduleOnRN(onChange, { ...crop, scale: scale.get(), x: x.get(), y: y.get() });
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      startX.set(x.get());
      startY.set(y.get());
    })
    .onUpdate((e) => {
      place(startX.get() + e.translationX, startY.get() + e.translationY);
    })
    .onEnd(commit);

  const pinch = Gesture.Pinch()
    .onStart(() => {
      startScale.set(scale.get());
    })
    .onUpdate((e) => {
      scale.set(Math.max(1, Math.min(5, startScale.get() * e.scale)));
      place(x.get(), y.get());
    })
    .onEnd(commit);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { scale: scale.get() },
    ],
  }));

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pan, pinch)}>
      <View style={{ width, height }} className="overflow-hidden rounded-lg border border-white bg-surface2">
        <Animated.View style={[{ width, height }, style]}>
          <CropImage uri={uri} ratio={ratio} frameW={width} rotation={crop.rotation} onRatio={onRatio} />
        </Animated.View>
        <Image
          source={require('@/assets/icons/crop-grid.svg')}
          contentFit="fill"
          pointerEvents="none"
          style={{ position: 'absolute', inset: 0 }}
        />
      </View>
    </GestureDetector>
  );
}
