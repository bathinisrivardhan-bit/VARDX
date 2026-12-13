import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Copy, ErrorText, Field, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { exerciseCatalog, type Exercise } from '@/services/fitness'
import { entryId, useFitness } from '@/state/fitness-store'

type DraftExercise = { exercise: Exercise; sets: string; reps: string; restSeconds: string }

function draft(exercise: Exercise): DraftExercise {
  return { exercise, sets: String(exercise.sets), reps: String(exercise.reps), restSeconds: String(exercise.restSeconds) }
}

export default function WorkoutEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const { records, update } = useFitness()
  const existing = records.customWorkouts.find(workout => workout.id === id)
  const [name, setName] = useState(existing?.name ?? '')
  const [exercises, setExercises] = useState<DraftExercise[]>(() => existing?.exercises.map(draft) ?? [])
  const [error, setError] = useState('')

  function move(index: number, offset: number) {
    setExercises(items => {
      const moved = [...items]
      const destination = index + offset
      const [item] = moved.splice(index, 1)
      moved.splice(destination, 0, item)
      return moved
    })
  }

  function change(id: string, key: 'sets' | 'reps' | 'restSeconds', value: string) {
    setError('')
    setExercises(items => items.map(item => item.exercise.id === id ? { ...item, [key]: value } : item))
  }

  function save(duplicate: boolean) {
    if (!name.trim() || !exercises.length) {
      setError('Enter a workout name and add at least one exercise.')
      return
    }
    const finalized = exercises.map(item => ({
      ...item.exercise, sets: Number(item.sets), reps: Number(item.reps), restSeconds: Number(item.restSeconds),
    }))
    if (finalized.some(item => !Number.isInteger(item.sets) || item.sets < 1 || item.sets > 20 ||
        !Number.isInteger(item.reps) || item.reps < 1 || item.reps > 300 ||
        !Number.isInteger(item.restSeconds) || item.restSeconds < 15 || item.restSeconds > 600)) {
      setError('Use 1–20 sets, 1–300 reps, and 15–600 seconds of rest.')
      return
    }
    const workout = {
      id: duplicate ? entryId() : existing?.id ?? entryId(),
      name: name.trim() + (duplicate ? ' (copy)' : ''),
      exercises: finalized,
    }
    update(data => ({ ...data, customWorkouts: existing && !duplicate
      ? data.customWorkouts.map(item => item.id === workout.id ? workout : item)
      : [...data.customWorkouts, workout] }))
    router.replace('/workout')
  }

  return <Screen>
    <Reveal><Copy kind="display" style={{ fontSize: 51, lineHeight: 52 }}>{existing ? 'Edit workout' : 'New workout'}</Copy></Reveal>
    <Field label="Workout name" maxLength={80} value={name} onChangeText={setName} />
    {exercises.map(({ exercise, sets, reps, restSeconds }, index) => <Panel key={exercise.id} style={layout.stack}>
      <Copy kind="label">{exercise.name}</Copy>
      <View style={layout.grid}>
        <View style={layout.half}><Field label="Sets" keyboardType="number-pad" value={sets} onChangeText={value => change(exercise.id, 'sets', value)} /></View>
        <View style={layout.half}><Field label="Reps" keyboardType="number-pad" value={reps} onChangeText={value => change(exercise.id, 'reps', value)} /></View>
      </View>
      <Field label="Rest (seconds)" keyboardType="number-pad" value={restSeconds} onChangeText={value => change(exercise.id, 'restSeconds', value)} />
      <View style={layout.grid}>
        <Button label="Move up" style={layout.half} secondary disabled={index === 0} onPress={() => move(index, -1)} />
        <Button label="Move down" style={layout.half} secondary disabled={index === exercises.length - 1} onPress={() => move(index, 1)} />
      </View>
      <Button label="Remove exercise" secondary onPress={() => setExercises(items => items.filter(item => item.exercise.id !== exercise.id))} />
    </Panel>)}
    {exerciseCatalog.some(exercise => !exercises.some(item => item.exercise.id === exercise.id)) &&
      <Panel><Copy kind="label">Add exercise</Copy>
        {exerciseCatalog.filter(exercise => !exercises.some(item => item.exercise.id === exercise.id)).map(exercise =>
          <Button label={exercise.name} key={exercise.id} secondary onPress={() => setExercises(items => [...items, draft(exercise)])} />)}
      </Panel>}
    {!!error && <ErrorText>{error}</ErrorText>}
    <Button label="Save workout" onPress={() => save(false)} />
    {!!existing && <Button label="Save as a copy" secondary onPress={() => save(true)} />}
    <Button label="Cancel" secondary onPress={() => router.replace('/workout')} />
  </Screen>
}
