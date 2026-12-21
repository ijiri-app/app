import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { Cta } from '@/components/cta';
import { ChevronRight, Segmented } from '@/components/menu';
import { ScreenHeader } from '@/components/screen-header';
import { Sheet, SheetTextButton } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { CAR_MODELS, GARAGE_CARS, type CarModel, type GarageCar } from '@/data/mock';

export type CarDraft = Pick<GarageCar, 'id' | 'brand' | 'name' | 'gen' | 'year' | 'owned'>;

/** 비어 있으면 null, 문제가 있으면 안내 문구 */
export function handleError(handle: string, taken: string[]): string | null {
  if (!handle) return null;
  if (!/^[a-z0-9._]+$/.test(handle)) return '영문 소문자, 숫자, 점(.), 밑줄(_)만 쓸 수 있어요';
  if (handle.length < 3 || handle.length > 30) return '3~30자로 정해 주세요';
  if (taken.includes(handle)) return '이미 쓰고 있는 ID예요';
  return null;
}

export const takenHandles = (mine: GarageCar[]) => [...GARAGE_CARS, ...mine].map((c) => c.id);

export function HandleField({ value, onChange, taken }: { value: string; onChange: (v: string) => void; taken: string[] }) {
  const error = handleError(value, taken);
  return (
    <TextField
      label="차량 ID"
      value={value}
      onChangeText={(v) => onChange(v.trim().toLowerCase())}
      placeholder="avante.n.blue"
      autoCapitalize="none"
      autoCorrect={false}
      maxLength={30}
      left={<Text className="-mr-1 font-mono text-base text-text3">@</Text>}
      right={value && !error ? <Text className="font-sans text-[13px] text-accent">✓ 쓸 수 있어요</Text> : undefined}
      helper={
        <Text className={`font-sans text-[15px] leading-[22px] ${error ? 'text-dangerText' : 'text-text3'}`}>
          {error ?? '영문 소문자, 숫자, 점(.), 밑줄(_)로 3~30자. 14일에 한 번 바꿀 수 있어요.'}
        </Text>
      }
    />
  );
}

// 디자인 "내 차 등록": 등록과 수정이 같이 씀 (수정할 때는 ID 칸 대신 footer)
export function CarForm({
  title,
  submitLabel,
  initial,
  taken,
  footer,
  onSubmit,
}: {
  title: string;
  submitLabel: string;
  initial?: CarDraft;
  /** 넘기면 차량 ID 칸을 보여 주고 중복을 검사 */
  taken?: string[];
  footer?: ReactNode;
  onSubmit: (d: CarDraft) => void;
}) {
  const [draft, setDraft] = useState<CarDraft>(initial ?? { id: '', brand: '', name: '', gen: '', year: '', owned: true });
  const [picking, setPicking] = useState(false);
  const patch = (p: Partial<CarDraft>) => setDraft((d) => ({ ...d, ...p }));

  const year = Number(draft.year);
  const yearOk = /^\d{4}$/.test(draft.year) && year >= 1950 && year <= new Date().getFullYear() + 1;
  const ready = !!draft.name && yearOk && (!taken || (!!draft.id && !handleError(draft.id, taken)));

  return (
    <View className="flex-1 bg-bg">
      <SafeAreaView edges={{ top: 'additive', bottom: 'maximum' }} className="flex-1 pb-10">
        <KeyboardAvoidingView keyboardVerticalOffset={12} className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View className="pt-2">
            <ScreenHeader title={title} />
          </View>
          <ScrollView className="flex-1" contentContainerClassName="gap-6 px-5 pb-6 pt-6" keyboardShouldPersistTaps="handled">
            <View className="gap-2">
              <Text className="font-sans text-[15px] text-text3">차종</Text>
              <Pressable
                onPress={() => setPicking(true)}
                accessibilityRole="button"
                className="min-h-[60px] flex-row items-center gap-3 rounded-xl border border-lineStrong bg-surface2 px-3.5 py-2 active:opacity-80">
                <View className="flex-1 gap-0.5">
                  <Text className={`font-sans-medium text-lg ${draft.name ? 'text-text1' : 'text-text3'}`}>
                    {draft.name ? `${draft.brand} ${draft.name}` : '차종을 골라 주세요'}
                  </Text>
                  {draft.gen !== '' && <Text className="font-sans text-[13px] text-text3">{draft.gen}</Text>}
                </View>
                <ChevronRight />
              </Pressable>
            </View>
            <TextField
              label="연식"
              value={draft.year}
              onChangeText={(v) => patch({ year: v.replace(/\D/g, '') })}
              placeholder="2023"
              keyboardType="number-pad"
              maxLength={4}
              helper={
                draft.year.length === 4 && !yearOk ? (
                  <Text className="font-sans text-[15px] text-dangerText">연식을 다시 확인해 주세요</Text>
                ) : undefined
              }
            />
            {taken && <HandleField value={draft.id} onChange={(id) => patch({ id })} taken={taken} />}
            <View className="gap-2">
              <Text className="font-sans text-[15px] text-text3">지금 이 차를</Text>
              <Segmented
                items={[
                  { value: 'now', label: '타고 있어요' },
                  { value: 'past', label: '예전에 탔어요' },
                ]}
                value={draft.owned ? 'now' : 'past'}
                onChange={(v) => patch({ owned: v === 'now' })}
              />
            </View>
            {footer}
          </ScrollView>
          <View className="px-5 pt-2">
            <Cta label={submitLabel} enabled={ready} onPress={() => onSubmit(draft)} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {picking && <CarModelSheet onClose={() => setPicking(false)} onPick={(p) => patch(p)} />}
    </View>
  );
}

// 디자인 "차종 선택 시트": 모델 → 세대 → 트림
function CarModelSheet({
  onClose,
  onPick,
}: {
  onClose: () => void;
  onPick: (p: Pick<CarDraft, 'brand' | 'name' | 'gen'>) => void;
}) {
  const [model, setModel] = useState<CarModel>();
  const [gen, setGen] = useState<string>();
  const step = !model ? 0 : !gen ? 1 : 2;

  return (
    <Sheet onClose={onClose}>
      {(close) => {
        const finish = (m: CarModel, g: string, trim?: string) => {
          onPick({ brand: m.brand, name: trim ? `${m.name} ${trim}` : m.name, gen: g });
          close();
        };
        const rows =
          step === 0
            ? CAR_MODELS.map((m) => ({ key: m.name, name: `${m.brand} ${m.name}`, meta: m.meta, onPress: () => setModel(m) }))
            : step === 1
              ? model!.gens.map((g) => ({
                  key: g.code,
                  name: `${g.code} (${g.years})`,
                  meta: g.meta,
                  onPress: () => (model!.trims.length > 0 ? setGen(g.code) : finish(model!, g.code)),
                }))
              : model!.trims.map((t) => ({
                  key: t.name,
                  name: t.name,
                  meta: t.meta,
                  onPress: () => finish(model!, gen!, t.name),
                }));
        const crumb = [
          `${step + 1} / 3`,
          model ? `${model.brand} ${model.name}` : '어떤 차인가요',
          gen,
        ].filter(Boolean).join(' · ');
        return (
          <View className="shrink">
            <View className="flex-row items-center gap-3">
              {step > 0 && <BackButton onPress={() => (step === 2 ? setGen(undefined) : setModel(undefined))} />}
              <Text className="flex-1 font-sans-semibold text-2xl text-text1">{['모델', '세대', '트림'][step]}</Text>
              <SheetTextButton label="닫기" onPress={() => close()} />
            </View>
            <Text className="pb-2 pt-2 font-sans text-[15px] text-text3">{crumb}</Text>
            <ScrollView className="shrink">
              {rows.map((r, i) => (
                <View key={r.key}>
                  {i > 0 && <View className="h-px bg-surface4" />}
                  <Pressable onPress={r.onPress} accessibilityRole="button" className="min-h-[60px] flex-row items-center gap-3 active:opacity-70">
                    <View className="flex-1 gap-0.5">
                      <Text className="font-sans-medium text-lg text-text1">{r.name}</Text>
                      {r.meta && <Text className="font-sans text-[13px] text-text3">{r.meta}</Text>}
                    </View>
                    <ChevronRight />
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        );
      }}
    </Sheet>
  );
}
