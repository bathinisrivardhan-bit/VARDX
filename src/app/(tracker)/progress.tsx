import { useState } from 'react'
import { View } from 'react-native'
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated'
import Svg, { Circle, Line, Polyline } from 'react-native-svg'

import { Button, Choices, Copy, Empty, ErrorText, Field, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'
import { dayKey, previousDays, summary } from '@/services/fitness'
import { entryId, isToday } from '@/state/fitness-store'
import { currentStreak } from '@/services/scoring'

const metrics = ['Weight', 'Calories', 'Protein', 'Water', 'Workouts', 'Strength'] as const
type Metric = typeof metrics[number]
const units: Record<Metric, string> = { Weight: 'kg', Calories: 'kcal', Protein: 'g', Water: 'L', Workouts: 'sessions', Strength: 'kg' }

export default function ProgressPage() {
  const { records, now, profile, update } = useDaily()
  const [metric, setMetric] = useState<Metric>('Weight')
  const [weight, setWeight] = useState('')
  const [error, setError] = useState('')
  const entries = [...records.weight].reverse()
  const current = entries[0]?.kg ?? profile.weight

  const workoutDays = new Set(records.workouts.filter(item => item.completedAt).map(item => item.day))
  const nutritionDays = new Set(records.meals.map(item => dayKey(new Date(item.at))))
  const waterDays = new Set(records.water.map(item => dayKey(new Date(item.at))))
  const trackingDays = new Set([...workoutDays, ...nutritionDays, ...waterDays])
  const streaks = [
    ['Overall', currentStreak(trackingDays, now, dayKey)],
    ['Workouts', currentStreak(workoutDays, now, dayKey)],
    ['Nutrition', currentStreak(nutritionDays, now, dayKey)],
    ['Water', currentStreak(waterDays, now, dayKey)],
  ] as const
  const achievements = [
    { title: 'First Workout', earned: workoutDays.size > 0 },
    { title: 'First Meal', earned: nutritionDays.size > 0 },
    { title: 'First Water Log', earned: waterDays.size > 0 },
  ]

  const week = previousDays(now, 7)
  const points = week.map(date => {
    const key = dayKey(date)
    const latest = entries.find(item => isToday(item.at, date))
    const meals = records.meals.filter(item => isToday(item.at, date))
    const water = records.water.filter(item => isToday(item.at, date))
    const workouts = records.workouts.filter(item => item.day === key && item.completedAt)
    const nutrition = summary(meals)
    const weights = workouts.flatMap(item => item.sets.map(set => set.weight))
    const values: Record<Metric, number | null> = {
      Weight: latest?.kg ?? null,
      Calories: meals.length ? nutrition.calories : null,
      Protein: meals.length ? nutrition.protein : null,
      Water: water.length ? water.reduce((total, entry) => total + entry.ml, 0) / 1000 : null,
      Workouts: workouts.length || null,
      Strength: weights.length ? Math.max(...weights) : null,
    }
    return { key, label: date.toLocaleDateString(undefined, { weekday: 'short' }), value: values[metric] }
  })

  function logWeight() {
    const kg = Number(weight)
    if (!Number.isFinite(kg) || kg < 35 || kg > 350) {
      setError('Enter a weight between 35 and 350 kg.')
      return
    }
    const entry = { id: entryId(), at: new Date().toISOString(), kg }
    update(data => ({ ...data, weight: [...data.weight, entry] }))
    setWeight('')
    setError('')
    setMetric('Weight')
  }

  return <Screen>
    <Reveal><Copy kind="display">Progress</Copy><Copy tone="textSecondary">Your activity over the last seven days.</Copy></Reveal>
    <Reveal order={1} style={layout.stack}>
      <View style={layout.grid}>
        <Panel style={layout.half}><Copy kind="label">Current weight</Copy><Copy kind="number">{current} kg</Copy></Panel>
        <Panel style={layout.half}><Copy kind="label">Target weight</Copy><Copy kind="number">{profile.targetWeight} kg</Copy></Panel>
      </View>
      <Choices label="Chart metric" options={metrics} value={metric} onChange={setMetric} />
      <Animated.View key={metric} entering={FadeIn.duration(280).reduceMotion(ReduceMotion.System)}>
        {points.some(point => point.value !== null) ? <Chart points={points} metric={metric} /> :
          <Empty title="No entries in the last seven days" detail="Log an entry to start this chart." />}
      </Animated.View>
      <Panel>
        <Field label="Weight (kg)" keyboardType="decimal-pad" value={weight}
          onChangeText={value => { setWeight(value); setError('') }} />
        {!!error && <ErrorText>{error}</ErrorText>}
        <Button label="Log weight" onPress={logWeight} />
      </Panel>
      <Copy kind="section">Streaks</Copy>
      <View style={layout.grid}>
        {streaks.map(([name, length]) => <Panel key={name} style={layout.half}>
          <Copy kind="label">{name}</Copy><Copy kind="caption" tone="textSecondary">{length} {length === 1 ? 'day' : 'days'}</Copy>
        </Panel>)}
      </View>
      <Panel>
        <Copy kind="section">Achievements</Copy>
        {achievements.map(({ title, earned }) => <View key={title} style={layout.between}>
          <Copy>{title}</Copy><Copy kind="caption" tone={earned ? 'success' : 'textSecondary'}>{earned ? 'Unlocked' : 'Locked'}</Copy>
        </View>)}
      </Panel>
      <Copy kind="section">Weight history</Copy>
      {entries.slice(0, 15).map(entry => <Panel key={entry.id} style={layout.between}>
        <Copy kind="label">{entry.kg} kg</Copy>
        <Copy kind="caption" tone="textSecondary">{new Date(entry.at).toLocaleDateString()}</Copy>
      </Panel>)}
    </Reveal>
  </Screen>
}

type Point = { key: string; label: string; value: number | null }

function Chart({ points, metric }: { points: Point[]; metric: Metric }) {
  const theme = useTheme()
  const entries = points.flatMap((point, index) => point.value === null ? [] : [{ ...point, value: point.value, index }])
  const values = entries.map(point => point.value)
  const maximum = Math.max(...values)
  const minimum = Math.min(...values)
  const padding = Math.max(0.25, (maximum - minimum) * 0.1)
  const low = metric === 'Weight' ? minimum - padding : 0
  const high = Math.max(maximum + padding, 1)
  const position = entries.map(point => ({
    ...point,
    x: 18 + point.index * 44,
    y: 109 - (point.value - low) / (high - low) * 89,
  }))
  const chartLabel = entries.map(point => point.label + ' ' + point.value + ' ' + units[metric]).join(', ')
  const peak = metric === 'Strength' ? 'Heaviest logged set' : 'Daily ' + metric.toLowerCase()

  return <Panel accessible accessibilityLabel={peak + '. ' + chartLabel}>
    <Copy kind="label">{peak}</Copy>
    <Svg width="100%" height={148} viewBox="0 0 300 130" preserveAspectRatio="none">
      {[20, 50, 80, 110].map(y => <Line key={y} x1="18" x2="282" y1={y} y2={y} stroke={theme.border} strokeWidth={1} />)}
      <Polyline points={position.map(point => point.x + ',' + point.y).join(' ')} fill="none"
        stroke={theme.accentText} strokeWidth={3} strokeLinejoin="round" />
      {position.map(point => <Circle key={point.key} cx={point.x} cy={point.y} r={4} fill={theme.accentText} />)}
    </Svg>
    <View style={layout.between}>{points.map(point => <Copy key={point.key} kind="caption" tone="textSecondary">{point.label}</Copy>)}</View>
    <Copy kind="caption" tone="textSecondary">Latest {entries.at(-1)?.value} {units[metric]} · {entries.length} logged {entries.length === 1 ? 'day' : 'days'}</Copy>
  </Panel>
}
