import { StyleSheet, Text, useColorScheme, View } from 'react-native';

export default function IndexScreen() {
  const isDark = useColorScheme() === 'dark';

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? '#141413' : '#FAF9F6' },
      ]}
    >
      <Text
        style={[
          styles.title,
          { color: isDark ? '#F5F4F0' : '#111111' },
        ]}
      >
        JKeeping
      </Text>
      <Text
        style={[
          styles.subtitle,
          { color: isDark ? '#9E9C96' : '#61605C' },
        ]}
      >
        Zinciri kırmadan günlük takip
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
});
