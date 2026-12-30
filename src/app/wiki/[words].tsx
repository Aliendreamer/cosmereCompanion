import { useLocalSearchParams } from 'expo-router';

import { WikiPageScreen } from '@/screens/wiki-page';

export default function WikiPageRoute() {
  const { words } = useLocalSearchParams<{ words: string }>();
  return <WikiPageScreen words={words} />;
}
