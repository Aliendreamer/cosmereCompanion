import { Tabs } from 'expo-router';

import { TabBar } from '@/components/tab-bar';
import { useT } from '@/i18n';
import { useRules } from '@/rules/provider';

export default function TabsLayout() {
  const { tabs } = useT();
  const { summary } = useRules();
  const screens = [
    { name: 'index', label: tabs.home, icon: 'home' as const },
    { name: 'news', label: tabs.news, icon: 'news' as const },
    { name: 'books', label: tabs.books, icon: 'books' as const },
    { name: 'rules', label: tabs.rules, icon: 'rules' as const },
    { name: 'settings', label: tabs.settings, icon: 'settings' as const },
  ];
  // Rules shows only while there are rules on the phone.
  const bar = screens.filter(({ name }) => name !== 'rules' || summary);

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state, navigateToTab }) => (
        <TabBar
          tabs={bar}
          active={state.routes[state.index]?.name ?? 'index'}
          onSelect={(name) => {
            const route = state.routes.find((candidate) => candidate.name === name);
            if (route) navigateToTab(route.key);
          }}
        />
      )}
    >
      {screens.map(({ name }) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
