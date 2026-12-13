import { router } from 'expo-router'
import { ArrowUpRight, CalendarDays, Droplet, Dumbbell, Flame, Utensils, Zap } from 'lucide-react-native'
import { ImageBackground, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'

import { Button, Copy, Meter, Panel, Reveal, Ring, Screen, layout } from '@/components/ui/vardx'
import { Colors, Palette, Radius, Spacing } from '@/constants/theme'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'
import { entryId } from '@/state/fitness-store'

const photo = require('@/assets/images/training-floor.jpg')

export default function Dashboard() {
  const { now, profile, targets, consumed, waterMl, planned, completed, score, update } = useDaily()
  const theme = useTheme()
  const { width } = useWindowDimensions()
  const name = profile.name.split(/\s+/)[0]
  const hour = now.getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const date = now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })
  function addWater() {
    update(data => ({ ...data, water: [...data.water, { id: entryId(), at: new Date().toISOString(), ml: 250 }] }))
  }
  return <Screen>
    <Reveal style={layout.between}>
      <View style={layout.flex}>
        <View style={layout.row}><Zap size={16} color={theme.accentText} fill={theme.accentText} />
          <Copy kind="label" style={styles.wordmark}>VARDX</Copy></View>
        <Copy kind="caption" tone="textSecondary" style={styles.date}>{date}</Copy>
      </View>
      <Pressable onPress={() => router.replace('/profile')} accessibilityLabel="Open profile" accessibilityRole="button"
        style={[styles.avatar, { backgroundColor: theme.surfaceSecondary, borderColor: theme.borderStrong }]}>
        <Copy kind="label" tone="accentText">{profile.name.slice(0, 2).toUpperCase()}</Copy>
      </Pressable>
    </Reveal>
    <Reveal order={1}>
      <Copy kind="display" style={styles.greeting}>{greeting}, {name}</Copy>
      <Copy tone="textSecondary">{profile.goal} · {profile.trainingDays} training days a week</Copy>
    </Reveal>
    <Reveal order={2} style={width >= 700 ? layout.grid : layout.stack}>
      <ImageBackground source={photo} resizeMode="cover"
        style={[styles.hero, width >= 700 && layout.half]} imageStyle={{ opacity: 0.77 }}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: Palette.photoStrongShade }]} />
        <View style={styles.heroContents}>
          <View style={layout.row}><Dumbbell size={19} color={Colors.dark.accent} />
            <Copy inverse kind="caption">{completed ? 'WORKOUT COMPLETE' : "TODAY’S WORKOUT"}</Copy></View>
          <Copy kind="section" inverse style={styles.workoutName}>{planned?.name ?? 'Recovery day'}</Copy>
          <Copy inverse tone="textSecondary">{planned ? profile.duration + ' min · ' + planned.exercises.length + ' exercises' : 'View your plan or start a session.'}</Copy>
          <Button label={completed ? 'View workout history' : planned ? 'Open workout' : 'View weekly plan'}
            icon={<ArrowUpRight size={16} color={theme.onAccent} />} onPress={() => router.replace('/workout')} />
        </View>
      </ImageBackground>
      <Panel style={[layout.between, width >= 700 && layout.half]}>
        <View style={layout.flex}>
          <Copy kind="label">VARDX Score</Copy>
          <Copy tone="textSecondary" kind="caption">Today’s progress toward your logged goals</Copy>
        </View>
        <Ring fraction={score / 100} size={104}><Copy kind="number">{score}</Copy><Copy kind="caption" tone="textSecondary">/ 100</Copy></Ring>
      </Panel>
    </Reveal>
    <Reveal order={3} style={layout.stack}>
      <Copy kind="section">Today’s overview</Copy>
      <View style={layout.grid}>
        <Panel style={layout.half}>
          <View style={layout.row}><Flame size={17} color={theme.accentText} /><Copy kind="label">Calories</Copy></View>
          <Copy kind="number">{Math.round(consumed.calories).toLocaleString()}</Copy>
          <Copy kind="caption" tone="textSecondary">of {targets.calories.toLocaleString()} kcal</Copy>
          <Meter fraction={consumed.calories / targets.calories} label="Calories logged" />
        </Panel>
        <Panel style={layout.half}>
          <View style={layout.row}><Utensils size={17} color={theme.accentText} /><Copy kind="label">Protein</Copy></View>
          <Copy kind="number">{Math.round(consumed.protein)} g</Copy>
          <Copy kind="caption" tone="textSecondary">of {targets.protein} g</Copy>
          <Meter fraction={consumed.protein / targets.protein} label="Protein logged" />
        </Panel>
      </View>
      <Panel>
        <View style={layout.between}>
          <View style={layout.row}><Droplet size={19} color={theme.accentText} /><Copy kind="label">Water</Copy></View>
          <Copy kind="caption">{(waterMl / 1000).toFixed(2)} / {(targets.water / 1000).toFixed(2)} L</Copy>
        </View>
        <Meter fraction={waterMl / targets.water} label="Water goal progress" />
        <View style={layout.grid}>
          <Button style={layout.half} label="+250 ml" onPress={addWater} />
          <Button style={layout.half} label="Water log" secondary onPress={() => router.push('/water')} />
        </View>
      </Panel>
      <Button label="Daily schedule" secondary icon={<CalendarDays size={17} color={theme.textPrimary} />}
        onPress={() => router.push('/schedule')} />
    </Reveal>
  </Screen>
}

const styles = StyleSheet.create({
  wordmark: { letterSpacing: 1.7 }, date: { marginTop: Spacing[1] },
  avatar: { width: 46, height: 46, borderWidth: 1, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
  greeting: { fontSize: 54, lineHeight: 54 },
  hero: { borderRadius: Radius.panel, overflow: 'hidden', minHeight: 212, backgroundColor: Colors.dark.surface },
  heroContents: { gap: Spacing[2], padding: Spacing[5], flex: 1, justifyContent: 'flex-end' },
  workoutName: { fontSize: 39, lineHeight: 41 },
})
