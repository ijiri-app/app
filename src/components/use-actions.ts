import { router } from 'expo-router';

import { useApp } from '@/components/app-store';
import { toast } from '@/components/toast';
import { useHaptic } from '@/components/use-haptic';
import type { Part } from '@/data/mock';

export function useWishlist() {
  const { wishlist, set, requireLogin } = useApp();
  const haptic = useHaptic();
  const has = (id: string) => wishlist.some((p) => p.id === id);
  const add = (part: Part) => set((s) => ({ wishlist: [part, ...s.wishlist.filter((p) => p.id !== part.id)] }));
  const remove = (part: Part) => {
    set((s) => ({ wishlist: s.wishlist.filter((p) => p.id !== part.id) }));
    toast.success('위시리스트에서 뺐어요', { action: { label: '되돌리기', onPress: () => add(part) } });
  };
  const toggle = (part: Part) => {
    if (has(part.id)) {
      remove(part);
      return;
    }
    requireLogin(() => {
      add(part);
      haptic();
      toast.success('위시리스트에 담았어요', { action: { label: '보기', onPress: () => router.navigate('/wishlist') } });
    }, part);
  };
  return { wishlist, has, toggle, remove };
}

export function useLike(postId: string) {
  const { likes, set, requireLogin } = useApp();
  const haptic = useHaptic();
  const liked = likes.includes(postId);
  const toggle = () =>
    requireLogin(() => {
      haptic();
      set((s) => ({ likes: s.likes.includes(postId) ? s.likes.filter((x) => x !== postId) : [...s.likes, postId] }));
    });
  return { liked, toggle };
}
