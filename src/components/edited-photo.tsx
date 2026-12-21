import { Text, useWindowDimensions, View } from 'react-native';

import { CropImage } from '@/components/crop-image';
import type { PlateMask, UploadPhoto } from '@/components/upload-store';

/** 자르기·번호판 편집을 하는 3:4 프레임 너비. crop/plate 좌표는 이 크기 기준 */
export function useEditFrameWidth() {
  return useWindowDimensions().width - 40;
}

export function PlateCover({ photo, mask, frameW }: { photo: UploadPhoto; mask: NonNullable<PlateMask>; frameW: number }) {
  const { crop } = photo;
  if (mask.mode === 'logo') {
    return (
      <View className="flex-1 items-center justify-center bg-accent">
        <Text className="font-logo text-sm text-onAccent">IJIRI</Text>
      </View>
    );
  }
  return (
    <View
      style={{
        position: 'absolute',
        left: -mask.x,
        top: -mask.y,
        width: frameW,
        height: (frameW * 4) / 3,
        transform: [{ translateX: crop.x }, { translateY: crop.y }, { scale: crop.scale }],
      }}>
      <CropImage uri={photo.uri} ratio={photo.ratio} frameW={frameW} rotation={crop.rotation} blurRadius={12} />
    </View>
  );
}

// 자르기와 번호판 가리기를 적용한 결과를 원하는 너비로 그림 (3:4)
export function EditedPhoto({ photo, width, radius = 0 }: { photo: UploadPhoto; width: number; radius?: number }) {
  const frameW = useEditFrameWidth();
  const frameH = (frameW * 4) / 3;
  const { crop, plate } = photo;
  return (
    <View style={{ width, height: (width * 4) / 3, borderRadius: radius, overflow: 'hidden' }} className="bg-surface2">
      <View style={{ width: frameW, height: frameH, transformOrigin: 'top left', transform: [{ scale: width / frameW }] }}>
        <View
          style={{
            width: frameW,
            height: frameH,
            transform: [{ translateX: crop.x }, { translateY: crop.y }, { scale: crop.scale }],
          }}>
          <CropImage uri={photo.uri} ratio={photo.ratio} frameW={frameW} rotation={crop.rotation} />
        </View>
        {plate && (
          <View
            className="overflow-hidden rounded-lg"
            style={{ position: 'absolute', left: plate.x, top: plate.y, width: plate.w, height: plate.h }}>
            <PlateCover photo={photo} mask={plate} frameW={frameW} />
          </View>
        )}
      </View>
    </View>
  );
}
