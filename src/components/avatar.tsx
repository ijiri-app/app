import { Image } from 'expo-image';
import { View } from 'react-native';

export function Avatar({ source, size }: { source?: number | string; size: number }) {
  if (source) return <Image source={source} contentFit="cover" style={{ width: size, height: size, borderRadius: size / 2 }} />;
  return (
    <View className="items-center justify-center bg-surface4" style={{ width: size, height: size, borderRadius: size / 2 }}>
      <Image source={require('@/assets/icons/tab-user.svg')} style={{ width: size * 0.32, height: size * 0.4 }} />
    </View>
  );
}
