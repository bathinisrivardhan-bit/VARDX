import { Plus } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Choices, Copy, Empty, ErrorText, Field, Meter, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'
import { mealTypes, type Meal, type Nutrition } from '@/services/fitness'
import { entryId } from '@/state/fitness-store'

const nutrients: { key: keyof Nutrition; label: string; unit: string }[] = [
  { key: 'calories', label: 'Calories', unit: 'kcal' }, { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbohydrates', unit: 'g' }, { key: 'fat', label: 'Fat', unit: 'g' },
  { key: 'fiber', label: 'Fiber', unit: 'g' },
]

type Draft = Record<'name' | 'quantity' | 'unit' | 'customMeal' | keyof Nutrition, string> &
  { meal: typeof mealTypes[number] }

const blank: Draft = {
  name: '', quantity: '1', unit: 'serving', meal: 'Breakfast', customMeal: '',
  calories: '', protein: '', carbs: '', fat: '', fiber: '',
}

export default function NutritionPage() {
  const { meals, consumed, targets, update } = useDaily()
  const [draft, setDraft] = useState<Draft | null>(null)
  const [editing, setEditing] = useState<Meal | null>(null)
  const [error, setError] = useState('')
  const theme = useTheme()

  function change<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft(previous => previous ? { ...previous, [key]: value } : previous)
    setError('')
  }

  function closeEditor() {
    setDraft(null)
    setEditing(null)
    setError('')
  }

  function edit(entry: Meal) {
    const standard = mealTypes.find(type => type === entry.meal && type !== 'Custom')
    setEditing(entry)
    setDraft({
      name: entry.name, quantity: String(entry.quantity), unit: entry.unit,
      meal: standard ?? 'Custom', customMeal: standard ? '' : entry.meal,
      calories: String(entry.calories), protein: String(entry.protein), carbs: String(entry.carbs),
      fat: String(entry.fat), fiber: String(entry.fiber),
    })
  }

  function save() {
    if (!draft) return
    const meal = draft.meal === 'Custom' ? draft.customMeal.trim() : draft.meal
    const quantity = Number(draft.quantity)
    const totals = {
      calories: Number(draft.calories), protein: Number(draft.protein),
      carbs: Number(draft.carbs), fat: Number(draft.fat), fiber: Number(draft.fiber),
    }
    if (!draft.name.trim() || !draft.unit.trim() || !meal || !Number.isFinite(quantity) || quantity <= 0 || quantity > 10000 ||
       !draft.calories.trim() || !Object.values(totals).every(value => Number.isFinite(value) && value >= 0 && value <= 15000)) {
      setError('Enter a food, meal, positive quantity, unit, and valid nutrition totals.')
      return
    }
    const entry = { ...totals, meal, quantity, name: draft.name.trim(), unit: draft.unit.trim(),
      id: editing?.id ?? entryId(), at: editing?.at ?? new Date().toISOString() }
    update(data => ({ ...data, meals: editing
      ? data.meals.map(item => item.id === entry.id ? entry : item)
      : [...data.meals, entry] }))
    closeEditor()
  }

  return <Screen>
    <Reveal><Copy kind="display">Nutrition</Copy><Copy tone="textSecondary">Today’s food and macro targets</Copy></Reveal>
    <Reveal order={1} style={layout.stack}>
      <Panel style={layout.stack}>{nutrients.map(({ key, label, unit }) => <View key={key}>
        <View style={layout.between}>
          <Copy kind="label">{label}</Copy>
          <Copy kind="caption">{Number(consumed[key].toFixed(1))} / {targets[key]} {unit}</Copy>
        </View>
        <Meter fraction={consumed[key] / targets[key]} label={label + ' goal progress'} />
      </View>)}</Panel>
      {draft ? <Reveal>
        <Panel style={layout.stack}>
          <Copy kind="section">{editing ? 'Edit food' : 'Log food'}</Copy>
          <Choices label="Meal" options={mealTypes} value={draft.meal} onChange={value => change('meal', value)} />
          {draft.meal === 'Custom' && <Field label="Meal name" maxLength={50} value={draft.customMeal} onChangeText={value => change('customMeal', value)} />}
          <Field label="Food name" maxLength={100} value={draft.name} onChangeText={value => change('name', value)} />
          <View style={layout.grid}>
            <View style={layout.half}><Field label="Quantity" keyboardType="decimal-pad" value={draft.quantity} onChangeText={value => change('quantity', value)} /></View>
            <View style={layout.half}><Field label="Unit" maxLength={25} value={draft.unit} onChangeText={value => change('unit', value)} /></View>
          </View>
          <Copy tone="textSecondary">Enter nutrition totals for the entire portion.</Copy>
          <View style={layout.grid}>{nutrients.map(({ key, label, unit }) => <View key={key} style={layout.half}>
            <Field label={label + ' (' + unit + ')'} keyboardType="decimal-pad" value={draft[key]}
              onChangeText={value => change(key, value)} />
          </View>)}</View>
          {!!error && <ErrorText>{error}</ErrorText>}
          <Button label="Save food" onPress={save} />
          <Button label="Cancel" onPress={closeEditor} secondary />
        </Panel>
      </Reveal> : <Button label="Log a meal" icon={<Plus size={18} color={theme.onAccent} />} onPress={() => setDraft(blank)} />}
    </Reveal>
    <Copy kind="section">Today’s meals</Copy>
    {!meals.length && <Empty title="No meals logged yet" detail="Add your first food to start tracking today’s nutrition." />}
    {[...new Set(meals.map(meal => meal.meal))].map(category => <Panel key={category} style={layout.stack}>
      <Copy kind="label">{category}</Copy>
      {meals.filter(meal => meal.meal === category).map(meal => <View key={meal.id} style={layout.stack}>
        <View>
          <Copy kind="label">{meal.name}</Copy>
          <Copy kind="caption" tone="textSecondary">{meal.quantity} {meal.unit} · {meal.calories} kcal · {meal.protein} g protein</Copy>
        </View>
        <View style={layout.grid}>
          <Button label="Edit" secondary style={layout.half} onPress={() => edit(meal)} />
          <Button label="Remove" secondary style={layout.half} onPress={() => {
            if (editing?.id === meal.id) closeEditor()
            update(data => ({ ...data, meals: data.meals.filter(item => item.id !== meal.id) }))
          }} />
        </View>
      </View>)}
    </Panel>)}
  </Screen>
}
