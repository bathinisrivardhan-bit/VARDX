import { router } from 'expo-router'
import { Check, Dumbbell, Timer } from 'lucide-react-native'
import { useEffect, useState } from 'react'
import { Pressable, View } from 'react-native'

import { Button, Copy, Empty, ErrorText, Field, Meter, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { Spacing } from '@/constants/theme'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'
import { exerciseCatalog, type Exercise, type Workout, type WorkoutSession } from '@/services/fitness'
import { entryId } from '@/state/fitness-store'

const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function WorkoutPage() {
  const { now, planned, sessions, records, today, profile, targets, update } = useDaily()
  const [open, setOpen] = useState<string | null>(null)
  const [history, setHistory] = useState<string | null>(null)
  const [end, setEnd] = useState(0)
  const [tick, setTick] = useState(Date.now())
  const theme = useTheme()
  const active = sessions.find(session => !session.completedAt)
  const selected = active?.workout ?? planned
  const totalSets = active?.workout.exercises.reduce((total, exercise) => total + exercise.sets, 0) ?? 0
  const remaining = Math.max(0, Math.ceil((end - tick) / 1000))
  const completed = records.workouts.filter(item => item.completedAt).reverse()

  useEffect(() => {
    if (!end) return
    const id = setInterval(() => {
      const time = Date.now()
      setTick(time)
      if (time >= end) setEnd(0)
    }, 250)
    return () => clearInterval(id)
  }, [end])

  function start(workout: Workout) {
    const session = { id: entryId(), day: today, workout, startedAt: new Date().toISOString(), sets: [] }
    update(data => data.workouts.some(item => item.day === today && !item.completedAt)
      ? data : { ...data, workouts: [...data.workouts, session] })
    setOpen(workout.exercises[0]?.id ?? null)
  }

  return <Screen>
    <Reveal><Copy kind="display">Workout</Copy><Copy tone="textSecondary">{profile.trainingDays} days a week · {profile.duration} min suggested</Copy></Reveal>
    <Reveal order={1} style={layout.stack}>
      <Panel>
        <Copy kind="label">Weekly plan</Copy>
        <View style={[layout.grid, { gap: Spacing[1] }]}>
          {[1, 2, 3, 4, 5, 6, 0].map(day => {
            const isTraining = targets.weeklyPlan.some(item => item.day === day)
            return <View key={day} style={{ flexGrow: 1, alignItems: 'center', paddingVertical: 7 }}>
              <Copy kind="caption" tone={day === now.getDay() ? 'accentText' : 'textSecondary'}>{days[day]}</Copy>
              <Copy kind="caption" tone={isTraining ? 'textPrimary' : 'textSecondary'}>{isTraining ? 'Train' : 'Rest'}</Copy>
            </View>
          })}
        </View>
      </Panel>
      <Panel>
        <View style={layout.row}><Dumbbell size={24} color={theme.accentText} /><Copy kind="section">{selected?.name ?? 'Recovery day'}</Copy></View>
        {active ? <>
          <Copy tone="textSecondary">{active.sets.length} of {totalSets} sets logged</Copy>
          <Meter fraction={active.sets.length / totalSets} label="Sets completed" />
        </> : <Button label={planned ? 'Start workout' : 'Start a full body session'} onPress={() => start(planned ?? {
          id: 'extra-session', name: 'Full Body Strength', exercises: exerciseCatalog.filter(item => ['squat', 'press', 'row'].includes(item.id)),
        })} />}
      </Panel>
      {remaining > 0 && <Panel style={layout.between}>
        <View style={layout.row}><Timer size={19} color={theme.accentText} />
          <Copy kind="label">Rest · {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</Copy></View>
        <Button label="Skip rest" secondary onPress={() => setEnd(0)} />
      </Panel>}
      {selected?.exercises.map(exercise => {
        const logged = active?.sets.filter(set => set.exerciseId === exercise.id) ?? []
        return <Panel key={exercise.id}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === exercise.id }}
            style={[layout.between, { minHeight: 44 }]} onPress={() => setOpen(open === exercise.id ? null : exercise.id)}>
            <View style={layout.flex}>
              <Copy kind="label">{exercise.name}</Copy>
              <Copy kind="caption" tone="textSecondary">{exercise.muscleGroup} · {exercise.sets} × {exercise.reps} · {exercise.restSeconds}s rest</Copy>
            </View>
            {logged.length === exercise.sets && <Check size={20} color={theme.success} />}
          </Pressable>
          {open === exercise.id && <View style={layout.stack}>
            <Copy>{exercise.instructions}</Copy>
            <Copy kind="caption" tone="textSecondary">{exercise.equipment} · {exercise.difficulty} · Also trains {exercise.secondaryMuscles.toLowerCase()}</Copy>
            {active && Array.from({ length: exercise.sets }, (_, index) => <SetForm key={active.id + ':' + exercise.id + ':' + index}
              exercise={exercise} number={index + 1} session={active}
              onRest={() => { const time = Date.now(); setTick(time); setEnd(time + exercise.restSeconds * 1000) }} />)}
          </View>}
        </Panel>
      })}
      {active && <Button label="Finish workout" disabled={!active.sets.length} onPress={() => {
        update(data => ({ ...data, workouts: data.workouts.map(session => session.id === active.id
          ? { ...session, completedAt: new Date().toISOString() } : session) }))
        setHistory(active.id)
        setEnd(0)
      }} />}
      <View style={layout.between}>
        <Copy kind="section">Custom workouts</Copy>
        <Button label="Create" secondary onPress={() => router.push('/workout-editor')} />
      </View>
      {!records.customWorkouts.length && <Empty title="Your training, your way" detail="Create a workout and use it on any day." />}
      {records.customWorkouts.map(workout => <Panel key={workout.id}>
        <Copy kind="label">{workout.name}</Copy>
        <Copy tone="textSecondary">{workout.exercises.length} exercises</Copy>
        <View style={layout.grid}>
          <Button label="Start" disabled={!!active} style={layout.half} onPress={() => start(workout)} />
          <Button label="Edit" secondary style={layout.half} onPress={() => router.push({ pathname: '/workout-editor', params: { id: workout.id } })} />
        </View>
      </Panel>)}
      <Copy kind="section">Workout history</Copy>
      {!completed.length && <Empty title="No completed workouts" detail="Finish a workout to see your duration and logged sets here." />}
      {completed.map(session => <Panel key={session.id}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: history === session.id }}
          onPress={() => setHistory(history === session.id ? null : session.id)} style={{ minHeight: 44 }}>
          <Copy kind="label">{session.workout.name}</Copy>
          <Copy kind="caption" tone="textSecondary">{session.day} · {Math.max(1, Math.round(
            (Date.parse(session.completedAt!) - Date.parse(session.startedAt)) / 60000,
          ))} min · {session.sets.length} sets</Copy>
        </Pressable>
        {history === session.id && session.workout.exercises.map(exercise => <View key={exercise.id}>
          <Copy kind="label">{exercise.name}</Copy>
          {session.sets.filter(set => set.exerciseId === exercise.id).map(set => <Copy key={set.set} tone="textSecondary">
            Set {set.set} · {set.weight} kg × {set.reps}
          </Copy>)}
        </View>)}
      </Panel>)}
    </Reveal>
  </Screen>
}

function SetForm({ exercise, number, session, onRest }: {
  exercise: Exercise; number: number; session: WorkoutSession; onRest: () => void
}) {
  const { update } = useDaily()
  const saved = session.sets.find(set => set.exerciseId === exercise.id && set.set === number)
  const [weight, setWeight] = useState(saved ? String(saved.weight) : '')
  const [reps, setReps] = useState(String(saved?.reps ?? exercise.reps))
  const [error, setError] = useState('')

  function save() {
    const load = Number(weight)
    const count = Number(reps)
    if (!Number.isFinite(load) || load < 0 || load > 900 || !Number.isInteger(count) || count < 1 || count > 300) {
      setError('Enter a weight between 0 and 900 kg and 1–300 whole reps.')
      return
    }
    const entry = { exerciseId: exercise.id, set: number, weight: load, reps: count }
    update(data => ({ ...data, workouts: data.workouts.map(item => item.id === session.id
      ? { ...item, sets: [...item.sets.filter(set => set.exerciseId !== exercise.id || set.set !== number), entry] }
      : item) }))
    setError('')
    if (!saved) onRest()
  }
  return <View style={{ gap: Spacing[2] }}>
    <Copy kind="caption" tone={saved ? 'success' : 'textSecondary'}>Set {number}{saved ? ' · Logged' : ''}</Copy>
    <View style={layout.grid}>
      <View style={layout.half}><Field label={`Set ${number} weight (kg)`} placeholder="0" keyboardType="decimal-pad" value={weight} onChangeText={setWeight} /></View>
      <View style={layout.half}><Field label={`Set ${number} reps`} keyboardType="number-pad" value={reps} onChangeText={setReps} /></View>
    </View>
    {!!error && <ErrorText>{error}</ErrorText>}
    <Button label={saved ? `Update set ${number}` : `Log set ${number}`} onPress={save} secondary={!!saved} />
  </View>
}
