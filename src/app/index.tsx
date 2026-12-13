import { ImageBackground, StyleSheet, View, useWindowDimensions } from 'react-native'
import { Redirect, router } from 'expo-router'
import { ArrowRight, MoveUpRight, Zap } from 'lucide-react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Button, Copy, Reveal, layout } from '@/components/ui/vardx'
import { Colors, Palette, Spacing } from '@/constants/theme'
import { useFitness } from '@/state/fitness-store'

const photo = require('@/assets/images/training-floor.jpg')

export default function Welcome() {
  const { records } = useFitness()
  const { width } = useWindowDimensions()
  if (records.profile) return <Redirect href="/today" />

  const wide = width >= 720
  return <View style={styles.root}>
    <ImageBackground source={photo} resizeMode="cover" style={StyleSheet.absoluteFill}
      imageStyle={{ opacity: 0.75 }} accessibilityIgnoresInvertColors />
    <View style={[StyleSheet.absoluteFill, { backgroundColor: Palette.photoShade }]} />
    <SafeAreaView style={styles.safe}>
      <Reveal><View style={layout.row}>
        <View style={styles.brandMark}><Zap size={18} color={Colors.dark.onAccent} fill={Colors.dark.onAccent} /></View>
        <Copy kind="section" inverse style={{ fontSize: 29, lineHeight: 33, letterSpacing: 1.1 }}>VARDX</Copy>
      </View></Reveal>
      <Reveal order={1} style={styles.feature}>
        <View style={styles.featureInner}>
          <MoveUpRight size={30} color={Colors.dark.accent} />
          <Copy kind="display" inverse style={{ fontSize: wide ? 98 : 67, lineHeight: wide ? 94 : 64 }}>
            BUILD YOUR{ '\n' }FITNESS ROUTINE
          </Copy>
          <Copy inverse style={styles.description}>Set a goal, plan your workouts, and track your meals, water, and progress in one place.</Copy>
        </View>
      </Reveal>
      <Reveal order={2} style={styles.actions}>
        <Button label="Set up my plan" onPress={() => router.push('/onboarding')}
          icon={<ArrowRight size={18} color={Colors.dark.onAccent} />} />
        <Copy kind="caption" inverse tone="textSecondary" style={{ textAlign: 'center' }}>Your personal profile stays on this device.</Copy>
      </Reveal>
    </SafeAreaView>
  </View>
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.dark.background },
  safe: { flex: 1, width: '100%', maxWidth: 1000, alignSelf: 'center',
    paddingTop: Spacing[5], paddingHorizontal: Spacing[6], paddingBottom: Spacing[6], justifyContent: 'space-between' },
  brandMark: { backgroundColor: Colors.dark.accent, padding: Spacing[2], borderRadius: 8 },
  feature: { alignItems: 'flex-start', justifyContent: 'flex-end', flexGrow: 1, paddingBottom: Spacing[6] },
  featureInner: { gap: Spacing[3], maxWidth: 600, width: '100%' },
  description: { maxWidth: 380, fontSize: 17, lineHeight: 24 },
  actions: { gap: Spacing[3], maxWidth: 380, width: '100%' },
})
