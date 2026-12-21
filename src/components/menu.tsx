import { Image } from 'expo-image';
import { Children, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

export function MenuCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View className="gap-2 px-5">
      {title && <Text className="font-sans text-[15px] text-text3">{title}</Text>}
      <View className="rounded-xl bg-surface1 px-4">
        {Children.toArray(children).map((c, i) => (
          <View key={i}>
            {i > 0 && <View className="h-px bg-surface3" />}
            {c}
          </View>
        ))}
      </View>
    </View>
  );
}

export function MenuRow({
  label,
  value,
  onPress,
  right,
}: {
  label: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      className="min-h-[52px] flex-row items-center justify-between gap-3 active:opacity-70">
      <Text className="font-sans-medium text-lg text-text1">{label}</Text>
      <View className="flex-row items-center gap-1.5">
        {value && <Text className="font-sans text-[15px] text-text3">{value}</Text>}
        {right ?? (onPress && <ChevronRight />)}
      </View>
    </Pressable>
  );
}

export function ChevronRight() {
  return <Image source={require('@/assets/icons/chevron-right.svg')} style={{ width: 20, height: 20 }} />;
}

export function Radio({ checked }: { checked: boolean }) {
  return (
    <View className={`size-[22px] items-center justify-center rounded-full border-2 ${checked ? 'border-accent' : 'border-muted'}`}>
      {checked && <View className="size-2.5 rounded-full bg-accent" />}
    </View>
  );
}

// 둘 중 하나 고르기 (번호판 화면의 흐리게/로고 스티커와 같은 모양)
export function Segmented<T extends string>({
  items,
  value,
  onChange,
}: {
  items: readonly { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View className="flex-row gap-2 rounded-xl bg-surface2 p-1">
      {items.map((it) => {
        const active = it.value === value;
        return (
          <Pressable
            key={it.value}
            onPress={() => onChange(it.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            className={`flex-1 items-center rounded-xl py-2.5 ${active ? 'bg-surface4' : ''}`}>
            <Text className={`font-sans-semibold text-[15px] ${active ? 'text-onAccent' : 'text-iconOff'}`}>{it.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View className="flex-row items-end justify-between px-5">
      <Text className="font-sans-medium text-lg text-text1">{children}</Text>
      {right}
    </View>
  );
}

/** 32pt 캡슐 버튼 */
export function PillButton({ label, onPress, outline }: { label: string; onPress: () => void; outline?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      className={`h-8 items-center justify-center rounded-2xl px-3 active:opacity-80 ${outline ? 'border border-lineStrong' : 'bg-surface2'}`}>
      <Text className="font-sans text-[15px] text-text1">{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ title, children, action }: { title: string; children?: string; action?: ReactNode }) {
  return (
    <View className="items-center gap-4 px-5 py-16">
      <View className="items-center gap-2">
        <Text className="text-center font-sans-medium text-lg text-text1">{title}</Text>
        {children && <Text className="text-center font-sans text-[15px] text-text3">{children}</Text>}
      </View>
      {action}
    </View>
  );
}
