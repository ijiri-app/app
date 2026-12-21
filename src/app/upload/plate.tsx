import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { CropImage } from '@/components/crop-image';
import { PlateCover } from '@/components/edited-photo';
import { Segmented } from '@/components/menu';
import { PhotoStrip } from '@/components/photo-strip';
import { ScreenHeader } from '@/components/screen-header';
import { useUpload, type PlateMask, type UploadPhoto } from '@/components/upload-store';

const BOX_W = 84;
const BOX_H = 40;

// Figma "11 Upload 3 Plate"
export default function UploadPlate() {
  const { width } = useWindowDimensions();
  const { photos, setPhotos, update } = useUpload();
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<'blur' | 'logo'>('blur');
  const photo = photos[index];
  if (!photo) return null;

  const frameW = width - 40;
  const frameH = (frameW * 4) / 3;
  // TODO: 번호판 자동 인식. 지금은 기본 위치에 박스를 놓고 사용자가 옮김
  const defaultMask = {
    mode,
    x: frameW / 2 - BOX_W / 2,
    y: frameH * 0.66,
    w: BOX_W,
    h: BOX_H,
  };
  const mask: PlateMask = photo.plate ?? defaultMask;

  const next = () => {
    // 손대지 않은 사진도 화면에 보인 기본 박스대로 가림
    setPhotos(photos.map((p) => (p.plate === undefined ? { ...p, plate: defaultMask } : p)));
    router.push('/upload/tag');
  };

  const setMask = (m: PlateMask) => update(photo.id, { plate: m });

  return (
    <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 bg-bg pb-10">
      <View className="flex-1 gap-5 pt-2">
        <ScreenHeader
          title="번호판 가리기"
          onNext={next}
        />
        <View className="items-center gap-4">
          <PlateEditor
            key={photo.id}
            photo={photo}
            width={frameW}
            mask={photo.plate === null ? null : mask}
            onChange={setMask}
            onRatio={(ratio) => update(photo.id, { ratio })}
          />
          <Text className="self-start px-5 font-sans text-[15px] text-text3">
            점선 상자를 끌어서 번호판 위에 놓아 주세요.
          </Text>
          <PhotoStrip photos={photos} index={index} onSelect={setIndex} />
        </View>
      </View>

      <View className="gap-2">
        <View className="px-5">
          <Segmented
            items={[
              { value: 'blur', label: '흐리게' },
              { value: 'logo', label: '로고 스티커' },
            ]}
            value={mode}
            onChange={(m) => {
              setMode(m);
              if (photo.plate !== null) setMask({ ...mask, mode: m });
            }}
          />
        </View>
        <View className="flex-row gap-3 px-5">
          <Pressable
            onPress={() => setMask({ mode, x: frameW / 2 - BOX_W / 2, y: frameH / 2 - BOX_H / 2, w: BOX_W, h: BOX_H })}
            className="flex-1 items-center rounded-xl bg-surface2 py-2.5 active:opacity-80">
            <Text className="font-sans-semibold text-[15px] text-onAccent">직접 그리기</Text>
          </Pressable>
          <Pressable
            onPress={() => setMask(null)}
            className="flex-1 items-center rounded-xl bg-surface2 py-2.5 active:opacity-80">
            <Text className="font-sans-semibold text-[15px] text-onAccent">번호판 없음</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

function PlateEditor({
  photo,
  width,
  mask,
  onChange,
  onRatio,
}: {
  photo: UploadPhoto;
  width: number;
  mask: PlateMask;
  onChange: (m: PlateMask) => void;
  onRatio: (ratio: number) => void;
}) {
  const height = (width * 4) / 3;
  const { crop } = photo;
  const imageTransform = [
    { translateX: crop.x },
    { translateY: crop.y },
    { scale: crop.scale },
  ];

  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const moveTo = (x: number, y: number) => {
    if (!mask) return;
    onChange({
      ...mask,
      x: Math.max(0, Math.min(width - mask.w, x)),
      y: Math.max(0, Math.min(height - mask.h, y)),
    });
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      startX.set(mask?.x ?? 0);
      startY.set(mask?.y ?? 0);
    })
    .onUpdate((e) => {
      scheduleOnRN(moveTo, startX.get() + e.translationX, startY.get() + e.translationY);
    });

  return (
    <View style={{ width, height }} className="overflow-hidden rounded-lg bg-surface2">
      <View style={{ width, height, transform: imageTransform }}>
        <CropImage uri={photo.uri} ratio={photo.ratio} frameW={width} rotation={crop.rotation} onRatio={onRatio} />
      </View>
      {mask && (
        <GestureDetector gesture={pan}>
          <View
            style={{ position: 'absolute', left: mask.x, top: mask.y, width: mask.w, height: mask.h }}
            className="overflow-hidden rounded-lg">
            <PlateCover photo={photo} mask={mask} frameW={width} />
            <View pointerEvents="none" className="absolute inset-0 rounded-lg border-2 border-dashed border-accent" />
          </View>
        </GestureDetector>
      )}
    </View>
  );
}
