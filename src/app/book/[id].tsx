import { useLocalSearchParams } from 'expo-router';

import { WithContent } from '@/components/with-content';
import { BookScreen } from '@/screens/book';

export default function BookRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <WithContent>{(content) => <BookScreen id={id} content={content} />}</WithContent>;
}
