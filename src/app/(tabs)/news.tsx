import { WithContent } from '@/components/with-content';
import { NewsScreen } from '@/screens/news';

export default function NewsRoute() {
  return <WithContent>{(content) => <NewsScreen content={content} />}</WithContent>;
}
