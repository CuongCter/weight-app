import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { DATABASE_NAME, migrateDbIfNeeded } from '@/db/migrations';
import { useProfileStore } from '@/store/useProfileStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Mở (và nâng cấp nếu cần) cơ sở dữ liệu trước khi hiện bất kỳ màn hình nào */}
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDbIfNeeded}>
        <RootNavigator />
      </SQLiteProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const db = useSQLiteContext();
  const { profile, loaded, load } = useProfileStore();

  useEffect(() => {
    load(db).finally(() => SplashScreen.hide());
  }, [db, load]);

  if (!loaded) return null; // vẫn đang hiện màn hình chờ (splash)

  const hasProfile = profile !== null;
  return (
    <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
      {/* Đã có hồ sơ → vào app chính */}
      <Stack.Protected guard={hasProfile}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="food/add" options={{ title: 'Thêm món', presentation: 'modal' }} />
        <Stack.Screen name="weight/add" options={{ title: 'Nhập cân nặng', presentation: 'modal' }} />
      </Stack.Protected>

      {/* Chưa có hồ sơ → onboarding */}
      <Stack.Protected guard={!hasProfile}>
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      </Stack.Protected>
    </Stack>
  );
}
