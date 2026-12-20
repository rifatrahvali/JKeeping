import {
  Inter_300Light,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { getDefaultGoalService } from '@/data';
import { GoalsProvider } from '@/state';
import { ThemeProvider, useTheme } from '@/theme';

function RootNavigator() {
  const { isDark, colors, isLoaded } = useTheme();

  if (!isLoaded) {
    return (
      <View
        testID="theme-loading-placeholder"
        style={[styles.placeholder, { backgroundColor: colors.surface }]}
      />
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="today" options={{ animation: 'none' }} />
        <Stack.Screen name="completed" options={{ animation: 'none' }} />
        <Stack.Screen name="active-goals" options={{ animation: 'default' }} />
        <Stack.Screen name="goal/[id]" options={{ animation: 'default' }} />
        <Stack.Screen
          name="new-goal"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_300Light,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const goalService = useMemo(() => getDefaultGoalService(), []);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider storage={goalService}>
        <GoalsProvider service={goalService}>
          <RootNavigator />
        </GoalsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
  },
});
