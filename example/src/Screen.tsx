import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_HEIGHT, useTabBarScrollHandler } from '@asaddevworld/tab-bars';

const ROWS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  title:
    [
      'Weekend plan',
      'Design review',
      'Trip photos',
      'Invoice 2041',
      'Lunch?',
      'Release notes',
      'Garden',
      'Reading list',
      'Flight details',
    ][i % 9] ?? 'Note',
  body: 'A short line of preview text so the list has some weight to it.',
}));

export function Screen({ title }: { title: string }) {
  const insets = useSafeAreaInsets();
  const onScroll = useTabBarScrollHandler();
  return (
    <Animated.ScrollView
      style={styles.screen}
      onScroll={onScroll}
      scrollEventThrottle={16}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: insets.top + 76,
          paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 40,
        },
      ]}
    >
      <Text style={styles.title}>{title}</Text>
      {ROWS.map((row) => (
        <View key={row.id} style={styles.row}>
          <Image
            source={{
              uri: `https://picsum.photos/seed/${title}-${row.id}/120/120`,
            }}
            style={styles.avatar}
            contentFit="cover"
            transition={120}
          />
          <View style={styles.text}>
            <Text style={styles.rowTitle}>{row.title}</Text>
            <Text style={styles.rowBody} numberOfLines={1}>
              {row.body}
            </Text>
          </View>
        </View>
      ))}
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B0C10' },
  content: { paddingHorizontal: 20 },
  title: {
    color: '#F3F4F6',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1C1F26',
  },
  text: { flex: 1 },
  rowTitle: { color: '#F3F4F6', fontSize: 16, fontWeight: '600' },
  rowBody: { color: '#9AA0AB', fontSize: 13, marginTop: 2 },
});
