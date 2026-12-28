import { Tabs } from 'expo-router';

import { TabBar } from '@/components/tab-bar';
import { useT } from '@/i18n';

export default function TabsLayout() {
  const { tabs } = useT();
  const bar = [
    { name: 'index', label: tabs.home, icon: 'home' as const },
    { name: 'news', label: tabs.news, icon: 'news' as const },
    { name: 'books', label: tabs.books, icon: 'books' as const },
    { name: 'settings', label: tabs.settings, icon: 'settings' as const },
  ];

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
      {bar.map(({ name }) => (
        <Tabs.Screen key={name} name={name} />
      ))}
    </Tabs>
  );
}
