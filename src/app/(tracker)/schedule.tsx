import { CalendarCheck, Circle } from 'lucide-react-native'
import { useState } from 'react'
import { Switch, View } from 'react-native'

import { Button, Copy, Empty, ErrorText, Field, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'
import type { Task } from '@/services/fitness'
import { entryId } from '@/state/fitness-store'

export default function Schedule() {
  const { records, today, now, update } = useDaily()
  const [draft, setDraft] = useState<Task | null>(null)
  const [error, setError] = useState('')
  const theme = useTheme()
  const todayTasks = records.tasks.filter(task => task.repeat || task.day === today)
    .sort((left, right) => left.time.localeCompare(right.time))
  const setTask = (id: string, change: (task: Task) => Task) =>
    update(data => ({ ...data, tasks: data.tasks.map(task => task.id === id ? change(task) : task) }))

  function save() {
    if (!draft) return
    if (!draft.name.trim() || !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) {
      setError('Enter a task name and a time in 24-hour HH:MM format.')
      return
    }
    const task = { ...draft, name: draft.name.trim() }
    update(data => ({ ...data, tasks: data.tasks.some(item => item.id === task.id)
      ? data.tasks.map(item => item.id === task.id ? task : item)
      : [...data.tasks, task] }))
    setDraft(null)
    setError('')
  }

  return <Screen>
    <Reveal><Copy kind="display">Schedule</Copy><Copy tone="textSecondary">
      {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
    </Copy></Reveal>
    {draft ? <Panel style={layout.stack}>
      <Field label="Task name" value={draft.name} maxLength={70} onChangeText={name => setDraft({ ...draft, name })} />
      <Field label="Time (HH:MM)" value={draft.time} placeholder="18:00" maxLength={5} onChangeText={time => setDraft({ ...draft, time })} />
      <View style={layout.between}><Copy kind="label">Repeat daily</Copy>
        <Switch accessibilityLabel="Repeat daily" value={draft.repeat}
          onValueChange={repeat => setDraft({ ...draft, repeat, day: today })} />
      </View>
      {!!error && <ErrorText>{error}</ErrorText>}
      <Button label="Save task" onPress={save} />
      <Button label="Cancel" secondary onPress={() => { setDraft(null); setError('') }} />
    </Panel> : <Button label="Add task" onPress={() => setDraft({
      id: entryId(), day: today, time: '', name: '', repeat: false, done: [],
    })} />}
    {!todayTasks.length && <Empty title="A clear schedule" detail="Add a task to plan the rest of your day." />}
    {todayTasks.map(task => {
      const done = task.done.includes(today)
      return <Panel key={task.id} style={layout.stack}>
        <View style={layout.row}>
          {done ? <CalendarCheck size={22} color={theme.success} /> : <Circle size={22} color={theme.textSecondary} />}
          <View style={layout.flex}>
            <Copy kind="label">{task.time} · {task.name}</Copy>
            <Copy kind="caption" tone={done ? 'success' : 'textSecondary'}>{done ? 'Completed' : task.repeat ? 'Repeats daily' : 'Today'}</Copy>
          </View>
        </View>
        <Button label={done ? 'Mark incomplete' : 'Mark complete'} secondary={done}
          onPress={() => setTask(task.id, item => ({ ...item, done: item.done.includes(today)
            ? item.done.filter(day => day !== today) : [...item.done, today] }))} />
        <View style={layout.grid}>
          <Button label="Edit" secondary style={layout.half} onPress={() => { setError(''); setDraft(task) }} />
          <Button label="Remove" secondary style={layout.half} onPress={() => {
            if (draft?.id === task.id) setDraft(null)
            update(data => ({ ...data, tasks: data.tasks.filter(item => item.id !== task.id) }))
          }} />
        </View>
      </Panel>
    })}
  </Screen>
}
