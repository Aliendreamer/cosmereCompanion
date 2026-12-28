import { useLocalSearchParams } from 'expo-router';

import { WithRules } from '@/components/with-rules';
import { RuleScreen } from '@/screens/rule';

export default function Rule() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <WithRules>{(library) => <RuleScreen id={id} library={library} />}</WithRules>;
}
