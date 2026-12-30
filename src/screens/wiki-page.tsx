import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { BackHandler, Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { AppText } from '@/components/app-text';
import { BackButton, useLeave } from '@/components/back-button';
import { Button } from '@/components/button';
import { ExternalLink } from '@/components/external-link';
import { Waiting } from '@/components/waiting';
import { useT } from '@/i18n';
import { GUTTER, useColors } from '@/theme';
import { isWiki, wikiPage } from '@/wiki/pages';
import { useWiki } from '@/wiki/provider';

// A page of the Coppermind as it is on their site. Nothing of it is changed or kept.
export function WikiPageScreen({ words }: { words: string }) {
  const web = useRef<WebView<object>>(null);
  // Where the web view starts, and where the user is now.
  const [start, setStart] = useState(() => wikiPage(words));
  const [url, setUrl] = useState(start);
  const [canGoBack, setCanGoBack] = useState(false);
  const [failed, setFailed] = useState(false);
  // Pages to go back to are lost with the web view.
  const hasBefore = canGoBack && !failed;
  const { warned, agree } = useWiki();
  const { top, bottom } = useSafeAreaInsets();
  const leave = useLeave('/wiki');
  const t = useT();
  const colors = useColors();

  const goBack = () => web.current?.goBack();
  const fail = () => setFailed(true);

  // The phone's own back button goes back in the wiki first.
  useFocusEffect(
    useCallback(() => {
      if (!hasBefore) return;
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        web.current?.goBack();
        return true;
      });
      return () => subscription.remove();
    }, [hasBefore]),
  );

  const retry = () => {
    setStart(url);
    setCanGoBack(false);
    setFailed(false);
  };

  return (
    <View
      style={[
        styles.screen,
        { paddingTop: top + 8, paddingBottom: bottom, backgroundColor: colors.background },
      ]}
    >
      <View style={styles.bar}>
        <BackButton home="/wiki" color={colors.link} onPress={hasBefore ? goBack : undefined} />
        <ExternalLink label="coppermind.net" url={url} />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.close}
          onPress={leave}
          style={styles.close}
        >
          <AppText variant="strong" color={colors.link}>
            ✕
          </AppText>
        </Pressable>
      </View>
      {!warned ? (
        <View style={styles.warning}>
          <AppText variant="heading">{t.wiki.spoilers}</AppText>
          <AppText style={styles.centered}>{t.wiki.warning}</AppText>
          <Button label={t.wiki.open} onPress={agree} />
        </View>
      ) : failed ? (
        <Waiting message={t.wiki.failed}>
          <Button label={t.content.retry} onPress={retry} />
        </Waiting>
      ) : (
        <WebView<object>
          ref={web}
          source={{ uri: start }}
          style={{ backgroundColor: colors.background }}
          startInLoadingState
          renderLoading={() => (
            <View style={StyleSheet.absoluteFill}>
              <Waiting />
            </View>
          )}
          allowsBackForwardNavigationGestures
          // A link that asks for a new window opens in this one.
          setSupportMultipleWindows={false}
          // Without this the web view opens links such as intent: and tel: by itself and does not ask below.
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={(request) => {
            // Frames inside a page belong to it. Only iOS tells about them.
            const isPart = request.isTopFrame === false || request.url.startsWith('about:');
            if (isPart || isWiki(request.url)) {
              return true;
            }
            // Only the browser: a page must not be able to open other apps.
            if (/^https?:/i.test(request.url)) {
              Linking.openURL(request.url).catch(() => {});
            }
            return false;
          }}
          onNavigationStateChange={(page) => {
            setUrl(page.url);
            setCanGoBack(page.canGoBack);
          }}
          onError={fail}
          // The phone stops web pages when it runs out of memory.
          onRenderProcessGone={fail}
          onContentProcessDidTerminate={fail}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: GUTTER,
  },
  close: { minWidth: 44, minHeight: 44, alignItems: 'flex-end', justifyContent: 'center' },
  warning: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, padding: GUTTER },
  centered: { textAlign: 'center' },
});
