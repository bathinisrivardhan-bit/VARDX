import { router } from 'expo-router'
import { CalendarDays, Droplet } from 'lucide-react-native'
import { Share, StyleSheet, View } from 'react-native'
import { useState } from 'react'

import { Button, Copy, ErrorText, Panel, Reveal, Screen, layout } from '@/components/ui/vardx'
import { Radius } from '@/constants/theme'
import { useDaily } from '@/features/daily'
import { useTheme } from '@/hooks/use-theme'

export default function ProfilePage() {
  const { profile, records, targets } = useDaily()
  const theme = useTheme()
  const [error, setError] = useState('')
  const lastWeight = records.weight.at(-1)?.kg ?? profile.weight

  async function exportData() {
    const message = JSON.stringify(records, null, 2)
    try {
      if (typeof document === 'undefined') {
        await Share.share({ title: 'VARDX data', message })
      } else {
        const url = URL.createObjectURL(new Blob([message], { type: 'application/json' }))
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = 'vardx-data.json'
        anchor.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
      setError('')
    } catch {
      setError('Could not export your data. Try again.')
    }
  }

  const details = [
    ['Goal', profile.goal], ['Current weight', lastWeight + ' kg'],
    ['Target weight', profile.targetWeight + ' kg'], ['Height', profile.height + ' cm'],
    ['Activity level', profile.activity], ['Training experience', profile.experience],
    ['Dietary preference', profile.diet], ['Estimated daily calories', targets.calories + ' kcal'],
  ]

  return <Screen>
    <Reveal><Copy kind="display">Profile</Copy><Copy tone="textSecondary">Your plan and personal data</Copy></Reveal>
    <Reveal order={1} style={layout.stack}>
      <Panel>
        <View style={layout.row}>
          <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
            <Copy kind="section" tone="onAccent">{profile.name.slice(0, 2).toUpperCase()}</Copy>
          </View>
          <View style={layout.flex}><Copy kind="section">{profile.name}</Copy><Copy tone="textSecondary">{profile.goal}</Copy></View>
        </View>
      </Panel>
      <Panel style={layout.stack}>
        {details.map(([label, value]) => <View key={label} style={layout.between}>
          <Copy kind="caption" tone="textSecondary" style={layout.flex}>{label}</Copy>
          <Copy kind="label" style={{ textAlign: 'right', flexShrink: 1 }}>{value}</Copy>
        </View>)}
        <Button label="Edit my plan" onPress={() => router.push({ pathname: '/onboarding', params: { edit: '1' } })} />
      </Panel>
      <View style={layout.grid}>
        <Button style={layout.half} label="Water" secondary icon={<Droplet size={16} color={theme.textPrimary} />}
          onPress={() => router.push('/water')} />
        <Button style={layout.half} label="Schedule" secondary icon={<CalendarDays size={16} color={theme.textPrimary} />}
          onPress={() => router.push('/schedule')} />
      </View>
      <Panel>
        <Copy kind="label">Your data</Copy>
        <Copy tone="textSecondary">Your profile and logs are stored on this device.</Copy>
        {!!error && <ErrorText>{error}</ErrorText>}
        <Button label="Export data" onPress={exportData} secondary />
      </Panel>
    </Reveal>
  </Screen>
}

const styles = StyleSheet.create({
  avatar: { width: 58, height: 58, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center' },
})
