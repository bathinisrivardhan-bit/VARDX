import { router, useLocalSearchParams } from 'expo-router'
import { ArrowLeft, ArrowRight } from 'lucide-react-native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Button, Choices, Copy, ErrorText, Field, Meter, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { useTheme } from '@/hooks/use-theme'
import { activities, defaultSchedule, diets, experience, genders, goals, personalize, type Profile } from '@/services/fitness'
import { entryId, useFitness } from '@/state/fitness-store'

type Draft = Omit<Profile, 'age' | 'height' | 'weight' | 'targetWeight' | 'trainingDays' | 'duration' | 'water'> &
  Record<'age' | 'height' | 'weight' | 'targetWeight' | 'trainingDays' | 'duration' | 'water', string>

const blank: Draft = {
  name: '', age: '', height: '', weight: '', targetWeight: '', gender: 'Other / prefer not to say',
  goal: 'General Fitness', activity: 'Moderate', experience: 'Beginner',
  trainingDays: '3', duration: '45', diet: 'Custom', water: '2000',
}

function toDraft(profile: Profile | null): Draft {
  if (!profile) return blank
  return {
    ...profile, age: String(profile.age), height: String(profile.height), weight: String(profile.weight),
    targetWeight: String(profile.targetWeight), trainingDays: String(profile.trainingDays),
    duration: String(profile.duration), water: String(profile.water),
  }
}

const titles = ['About you', 'Your fitness goal', 'Build your routine', 'Your starting plan']
const subtitles = [
  'These details help VARDX estimate your starting targets.',
  'Choose the goal and activity level that fit your current routine.',
  'Set the training time and water goal you can stick with.',
  'These are estimated fitness targets for adults. You can update your plan in Profile.',
]
const within = (value: string, low: number, high: number) => Number(value) >= low && Number(value) <= high

export default function Onboarding() {
  const { edit } = useLocalSearchParams<{ edit?: string }>()
  const { records, update } = useFitness()
  const [draft, setDraft] = useState(() => toDraft(edit ? records.profile : null))
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const theme = useTheme()
  function change<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft(previous => ({ ...previous, [key]: value }))
    setError('')
  }

  const profile: Profile = {
    ...draft, name: draft.name.trim(), age: Number(draft.age), height: Number(draft.height),
    weight: Number(draft.weight), targetWeight: Number(draft.targetWeight),
    trainingDays: Number(draft.trainingDays), duration: Number(draft.duration), water: Number(draft.water),
  }

  function advance() {
    if (step === 0 && (!profile.name || !Number.isInteger(profile.age) || !within(draft.age, 18, 100) ||
      !within(draft.height, 100, 250) || !within(draft.weight, 35, 350))) {
      setError('Enter your name, age (18–100), height (100–250 cm), and weight (35–350 kg).')
      return
    }
    if (step === 1 && !within(draft.targetWeight, 35, 350)) {
      setError('Enter a target weight between 35 and 350 kg.')
      return
    }
    if (step === 2 && (!Number.isInteger(profile.trainingDays) || !within(draft.trainingDays, 1, 7) ||
      !Number.isInteger(profile.duration) || !within(draft.duration, 15, 120) || !within(draft.water, 500, 5000))) {
      setError('Use 1–7 training days, 15–120 minutes, and a water goal of 500–5,000 ml.')
      return
    }
    if (step < 3) {
      setStep(step + 1)
      return
    }
    const now = new Date()
    update(data => ({
      ...data, profile, tasks: data.profile ? data.tasks : defaultSchedule(now),
      weight: data.profile ? data.weight : [{ id: entryId(), kg: profile.weight, at: now.toISOString() }],
    }))
    router.replace(edit ? '/profile' : '/today')
  }

  return <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]}>
    <Screen>
      <View style={layout.between}>
        <Button label="Back" secondary onPress={() => {
          if (step > 0) {
            setError('')
            setStep(step - 1)
          } else router.replace(edit ? '/profile' : '/')
        }} icon={<ArrowLeft size={15} color={theme.textPrimary} />} />
        <Copy kind="label" tone="accentText">Step {step + 1} of 4</Copy>
      </View>
      <Meter fraction={(step + 1) / 4} label="Setup progress" />
      <Reveal key={step} style={layout.stack}>
        <View>
          <Copy kind="display" style={styles.title}>{titles[step]}</Copy>
          <Copy tone="textSecondary">{subtitles[step]}</Copy>
        </View>
        {step === 0 && <>
          <Field label="Name" value={draft.name} autoComplete="name" maxLength={60} onChangeText={value => change('name', value)} />
          <Field label="Age" keyboardType="number-pad" value={draft.age} onChangeText={value => change('age', value)} />
          <Choices label="Gender" options={genders} value={draft.gender} onChange={value => change('gender', value)} />
          <View style={layout.grid}>
            <View style={layout.half}><Field label="Height (cm)" keyboardType="decimal-pad" value={draft.height} onChangeText={value => change('height', value)} /></View>
            <View style={layout.half}><Field label="Current weight (kg)" keyboardType="decimal-pad" value={draft.weight} onChangeText={value => change('weight', value)} /></View>
          </View>
        </>}
        {step === 1 && <>
          <Choices label="Fitness goal" options={goals} value={draft.goal} onChange={value => change('goal', value)} />
          <Field label="Target weight (kg)" keyboardType="decimal-pad" value={draft.targetWeight} onChangeText={value => change('targetWeight', value)} />
          <Choices label="Activity level" options={activities} value={draft.activity} onChange={value => change('activity', value)} />
          <Choices label="Training experience" options={experience} value={draft.experience} onChange={value => change('experience', value)} />
        </>}
        {step === 2 && <>
          <Field label="Training days per week" keyboardType="number-pad" value={draft.trainingDays} onChangeText={value => change('trainingDays', value)} />
          <Field label="Workout duration (min)" keyboardType="number-pad" value={draft.duration} onChangeText={value => change('duration', value)} />
          <Choices label="Dietary preference" options={diets} value={draft.diet} onChange={value => change('diet', value)} />
          <Field label="Daily water goal (ml)" keyboardType="number-pad" value={draft.water} onChangeText={value => change('water', value)} />
        </>}
        {step === 3 && <PlanPreview profile={profile} />}
        {!!error && <ErrorText>{error}</ErrorText>}
        <Button label={step === 3 ? (edit ? 'Save my plan' : 'Open my dashboard') : 'Continue'} onPress={advance}
          icon={<ArrowRight size={18} color={theme.onAccent} />} />
      </Reveal>
    </Screen>
  </SafeAreaView>
}

function PlanPreview({ profile }: { profile: Profile }) {
  const targets = personalize(profile)
  const entries = [
    ['Calories', targets.calories.toLocaleString() + ' kcal'], ['Protein', targets.protein + ' g'],
    ['Carbohydrates', targets.carbs + ' g'], ['Fat', targets.fat + ' g'],
    ['Water', (targets.water / 1000).toFixed(2) + ' L'],
    ['Training', profile.trainingDays + ' days × ' + profile.duration + ' min'],
  ]
  return <View style={layout.stack}>
    <View style={layout.grid}>{entries.map(([label, value]) =>
      <Panel key={label} style={layout.half}><Copy kind="label">{label}</Copy><Copy tone="accentText">{value}</Copy></Panel>)}</View>
    <Panel>
      <Copy kind="label">Suggested weekly workout plan</Copy>
      {targets.weeklyPlan.map(({ day, workout }) =>
        <Copy key={day} tone="textSecondary">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]} · {workout.name}</Copy>)}
    </Panel>
  </View>
}

const styles = StyleSheet.create({ root: { flex: 1 }, title: { fontSize: 53, lineHeight: 54 } })
