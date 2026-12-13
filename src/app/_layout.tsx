import '@/global.css'

import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue'
import { SplineSans_400Regular, SplineSans_500Medium, SplineSans_600SemiBold } from '@expo-google-fonts/spline-sans'
import { useFonts } from 'expo-font'
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'

import { Button, Copy, ErrorText } from '@/components/ui/vardx'
import { Colors } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'
import { FitnessProvider, useFitness } from '@/state/fitness-store'

SplashScreen.preventAutoHideAsync().catch(() => undefined)

function AppRoutes() {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const { ready, loadError, saveError, retry } = useFitness()
  const dark = theme === Colors.dark

  return <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
    <StatusBar style={dark ? 'light' : 'dark'} />
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      {ready ? <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.background },
        animation: reduceMotion ? 'none' : 'fade' }} /> :
        <View style={styles.wait}>
          {loadError ? <><ErrorText>VARDX could not read your saved data.</ErrorText><Button label="Retry" onPress={retry} /></> :
            <><ActivityIndicator color={theme.accentText} /><Copy>Opening VARDX</Copy></>}
        </View>}
      {saveError && <View style={[styles.error, { backgroundColor: theme.surfaceSecondary }]}>
        <ErrorText>Your latest changes could not be saved to this device.</ErrorText>
        <Button label="Retry saving" onPress={retry} secondary />
      </View>}
    </View>
  </ThemeProvider>
}

export default function AppLayout() {
  const [ready, error] = useFonts({
    BebasNeue_400Regular, SplineSans_400Regular, SplineSans_500Medium, SplineSans_600SemiBold,
  })
  useEffect(() => { if (ready || error) SplashScreen.hideAsync().catch(() => undefined) }, [ready, error])
  if (!ready && !error) return null
  return <FitnessProvider><AppRoutes /></FitnessProvider>
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  error: { gap: 8, padding: 12 },
})
