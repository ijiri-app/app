import { Image } from 'expo-image';

/** 회전까지 고려해 3:4 프레임을 꽉 채우는(scale 1 기준) 사진 크기. bw/bh = 화면에 보이는(회전 후) 크기 */
export function coverSize(ratio: number | undefined, frameW: number, rotation: number) {
  const frameH = (frameW * 4) / 3;
  const rotated = rotation % 180 !== 0;
  const r = ratio ?? 3 / 4;
  const visible = rotated ? 1 / r : r;
  const bw = Math.max(frameW, frameH * visible);
  const bh = bw / visible;
  return { frameH, bw, bh, w: rotated ? bh : bw, h: rotated ? bw : bh };
}

// 프레임 중앙에 놓인 사진. 이동/확대는 바깥 View(프레임 크기)의 transform 으로 적용
export function CropImage({
  uri,
  ratio,
  frameW,
  rotation,
  blurRadius,
  onRatio,
}: {
  uri: string;
  ratio?: number;
  frameW: number;
  rotation: number;
  blurRadius?: number;
  onRatio?: (ratio: number) => void;
}) {
  const { frameH, w, h } = coverSize(ratio, frameW, rotation);
  return (
    <Image
      source={{ uri }}
      contentFit="cover"
      blurRadius={blurRadius}
      onLoad={(e) => {
        const next = e.source.width / e.source.height;
        if (next > 0 && Number.isFinite(next) && next !== ratio) onRatio?.(next);
      }}
      style={{
        position: 'absolute',
        left: (frameW - w) / 2,
        top: (frameH - h) / 2,
        width: w,
        height: h,
        transform: [{ rotate: `${rotation}deg` }],
      }}
    />
  );
}
