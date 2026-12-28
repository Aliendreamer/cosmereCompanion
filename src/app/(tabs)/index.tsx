import { WithContent } from '@/components/with-content';
import { HomeScreen } from '@/screens/home';

export default function HomeRoute() {
  return <WithContent>{(content) => <HomeScreen content={content} />}</WithContent>;
}
