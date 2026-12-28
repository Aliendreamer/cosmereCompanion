import { useLocalSearchParams } from 'expo-router';

import { WithRules } from '@/components/with-rules';
import { GROUPS } from '@/rules/groups';
import { RuleGroupScreen } from '@/screens/rule-group';

export default function RuleGroup() {
  const { group } = useLocalSearchParams<{ group: string }>();
  const known = GROUPS.find((candidate) => candidate === group) ?? 'other';

  return <WithRules>{(library) => <RuleGroupScreen group={known} library={library} />}</WithRules>;
}
