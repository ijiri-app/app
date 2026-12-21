import { Image } from 'expo-image';
import { TextInput, View, type TextInputProps } from 'react-native';

// Figma "Search" 입력칸 (02 Interest)
export function SearchField(props: TextInputProps) {
  return (
    <View className="flex-row items-center gap-2 rounded-xl border border-lineStrong bg-surface2 px-3.5 py-2.5">
      <View className="size-6 items-center justify-center">
        <Image source={require('@/assets/icons/search.svg')} style={{ width: 20, height: 20 }} />
      </View>
      <TextInput
        keyboardAppearance="dark"
        placeholderTextColor="#969CA8"
        returnKeyType="search"
        autoCorrect={false}
        {...props}
        className="flex-1 p-0 font-sans-medium text-[18px] text-text1"
      />
    </View>
  );
}
