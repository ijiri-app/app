import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useApp } from '@/components/app-store';
import { EditedPhoto } from '@/components/edited-photo';
import type { GarageCar } from '@/data/mock';

// 차고 가로 목록 카드 (마이 / 다른 오너 프로필)
export function GarageCard({ car }: { car: GarageCar }) {
  return (
    <Link href={{ pathname: '/cars/[id]', params: { id: car.id } }} asChild>
      <Pressable className="w-56 overflow-hidden rounded-xl bg-surface1 active:opacity-80">
        <CarImage car={car} width={224} height={112} />
        <View className="gap-1 px-3.5 py-3">
          <Text className="font-mono text-[13px] text-text1" numberOfLines={1}>
            @{car.id}
          </Text>
          <Text className="font-sans text-[13px] text-text3" numberOfLines={1}>
            {car.name} · {car.year} · {car.owned ? '지금 타는 차' : '예전에 탄 차'}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
}

// 내 차는 가장 최근에 올린 글의 첫 사진이 대표 사진
export function CarImage({ car, width, height }: { car: GarageCar; width: number; height: number }) {
  const cover = useApp().posts.find((p) => p.carId === car.id)?.photos[0];
  if (car.image) return <Image source={car.image} contentFit="cover" style={{ width: '100%', height }} />;
  if (cover) {
    return (
      <View className="justify-center overflow-hidden" style={{ width, height }}>
        <EditedPhoto photo={cover} width={width} />
      </View>
    );
  }
  return (
    <View className="items-center justify-center bg-surface4" style={{ height }}>
      <Text className="font-sans-semibold text-xl text-muted">{car.name}</Text>
    </View>
  );
}
