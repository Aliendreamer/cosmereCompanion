import { WithRules } from '@/components/with-rules';
import { RulesScreen } from '@/screens/rules';

export default function Rules() {
  return <WithRules>{(library) => <RulesScreen library={library} />}</WithRules>;
}
