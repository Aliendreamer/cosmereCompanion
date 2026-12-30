import { SettingsButton } from '@/components/settings-button';
import { WithContent } from '@/components/with-content';
import { useContent } from '@/content/provider';
import { HomeScreen } from '@/screens/home';

export default function HomeRoute() {
  const { state } = useContent();

  return (
    <>
      <WithContent>{(content) => <HomeScreen content={content} />}</WithContent>
      {/* With content it is a part of the page and scrolls with it. */}
      {state.status !== 'ready' && <SettingsButton />}
    </>
  );
}
