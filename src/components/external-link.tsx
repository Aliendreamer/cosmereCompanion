import { Linking } from 'react-native';

import { TextLink } from '@/components/text-link';

type Props = { label: string; url: string };

export function ExternalLink({ label, url }: Props) {
  return <TextLink label={label} onPress={() => Linking.openURL(url)} />;
}
