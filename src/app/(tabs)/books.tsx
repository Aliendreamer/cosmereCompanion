import { WithContent } from '@/components/with-content';
import { BooksScreen } from '@/screens/books';

export default function BooksRoute() {
  return <WithContent>{(content) => <BooksScreen content={content} />}</WithContent>;
}
