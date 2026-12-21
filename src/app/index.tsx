import { Redirect } from 'expo-router';

import { useApp } from '@/components/app-store';

export default function Index() {
  const { loggedIn } = useApp();
  return <Redirect href={loggedIn ? '/feed' : '/onboarding'} />;
}
