import { Trash2 } from 'lucide-react-native'
import { useState } from 'react'
import { View } from 'react-native'

import { Button, Copy, Empty, ErrorText, Field, Panel, Reveal, Ring, Screen, layout } from '@/components/ui/vardx'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'
import { entryId } from '@/state/fitness-store'

export default function Water() {
  const { water, waterMl, targets, update } = useDaily()
  const [custom, setCustom] = useState('')
  const [error, setError] = useState('')
  const theme = useTheme()

  function add(ml: number) {
    if (!Number.isInteger(ml) || ml < 1 || ml > 3000) {
      setError('Enter a whole amount between 1 and 3,000 ml.')
      return
    }
    const entry = { id: entryId(), ml, at: new Date().toISOString() }
    update(data => ({ ...data, water: [...data.water, entry] }))
    setCustom('')
    setError('')
  }

  return <Screen>
    <Reveal><Copy kind="display">Water</Copy><Copy tone="textSecondary">Log what you drink throughout the day.</Copy></Reveal>
    <Reveal order={1} style={layout.stack}>
      <Panel style={layout.between}>
        <View style={layout.flex}>
          <Copy kind="section">Today’s intake</Copy>
          <Copy tone="textSecondary">Daily goal {(targets.water / 1000).toFixed(2)} L</Copy>
        </View>
        <Ring fraction={waterMl / targets.water}>
          <Copy kind="number">{(waterMl / 1000).toFixed(2)}</Copy><Copy kind="caption">litres</Copy>
        </Ring>
      </Panel>
      <View style={layout.grid}>
        {[250, 500, 750, 1000].map(ml => <Button key={ml} style={layout.half} label={'+ ' + ml + ' ml'} onPress={() => add(ml)} />)}
      </View>
      <Panel>
        <Field label="Custom amount (ml)" value={custom} keyboardType="number-pad"
          onChangeText={value => { setCustom(value); setError('') }} />
        {!!error && <ErrorText>{error}</ErrorText>}
        <Button secondary label="Log water" onPress={() => add(Number(custom))} />
      </Panel>
      <Copy kind="section">Today’s log</Copy>
      {!water.length && <Empty title="Nothing logged yet" detail="Tap an amount above to add your first drink today." />}
      {[...water].reverse().map(entry => <Panel key={entry.id} style={layout.between}>
        <View style={layout.flex}>
          <Copy kind="label">{entry.ml} ml</Copy>
          <Copy tone="textSecondary" kind="caption">{new Date(entry.at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</Copy>
        </View>
        <Button label="Remove" secondary icon={<Trash2 size={15} color={theme.textPrimary} />}
          onPress={() => update(data => ({ ...data, water: data.water.filter(item => item.id !== entry.id) }))} />
      </Panel>)}
    </Reveal>
  </Screen>
}
