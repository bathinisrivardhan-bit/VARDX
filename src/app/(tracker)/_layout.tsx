import { Redirect, Slot, router, usePathname, type Href } from 'expo-router'
import { Activity, CalendarDays, Droplet, Dumbbell, House, UserRound, Utensils, Zap } from 'lucide-react-native'
import { Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native'
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'

import { Copy, layout } from '@/components/ui/vardx'
import { Radius, Spacing } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'
import { useFitness } from '@/state/fitness-store'

const tabs = [
  { label: 'Home', href: '/today', Icon: House },
  { label: 'Workout', href: '/workout', Icon: Dumbbell },
  { label: 'Nutrition', href: '/nutrition', Icon: Utensils },
  { label: 'Progress', href: '/progress', Icon: Activity },
  { label: 'Profile', href: '/profile', Icon: UserRound },
] as const

const extra = [
  { label: 'Water', href: '/water', Icon: Droplet },
  { label: 'Schedule', href: '/schedule', Icon: CalendarDays },
] as const

export default function TrackerLayout() {
  const { records } = useFitness()
  const theme = useTheme()
  const pathname = usePathname()
  const { width } = useWindowDimensions()
  const sidebar = Platform.OS === 'web' && width >= 850
  if (!records.profile) return <Redirect href="/" />

  const nav = (sidebar ? [...tabs.slice(0, 3), extra[0], tabs[3], extra[1], tabs[4]] : tabs)
  return <SafeAreaView style={[styles.safe, { backgroundColor: theme.background, flexDirection: sidebar ? 'row' : 'column' }]}
    edges={['top', 'bottom', 'left', 'right']}>
    {!sidebar && <View style={styles.main}><Slot /></View>}
    <View accessibilityRole="tablist" accessibilityLabel="VARDX navigation"
      style={[sidebar ? styles.sidebar : styles.bottom, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      {sidebar && <View style={[layout.row, styles.logo]}>
        <Zap size={22} color={theme.accentText} fill={theme.accentText} /><Copy kind="section">VARDX</Copy>
      </View>}
      {nav.map(({ label, href, Icon }) => {
        const active = pathname === href || (href === '/today' && !sidebar && extra.some(item => item.href === pathname))
        return <Pressable key={href} onPress={() => { if (pathname !== href) router.replace(href as Href) }}
          accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={label}
          style={[sidebar ? styles.desktopTab : styles.tab, active && { backgroundColor: theme.surfaceSecondary }]}>
          <Icon size={20} strokeWidth={active ? 2.4 : 1.8} color={active ? theme.accentText : theme.textSecondary} />
          <Copy kind="caption" tone={active ? 'accentText' : 'textSecondary'}>{label}</Copy>
          {active && <Animated.View layout={LinearTransition.reduceMotion(ReduceMotion.System)}
            style={[sidebar ? styles.sideMarker : styles.marker, { backgroundColor: theme.accentText }]} />}
        </Pressable>
      })}
    </View>
    {sidebar && <View style={styles.main}><Slot /></View>}
  </SafeAreaView>
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  main: { flex: 1, minWidth: 0 },
  bottom: { flexDirection: 'row', borderTopWidth: 1, paddingHorizontal: Spacing[1], paddingVertical: Spacing[2], gap: Spacing[1] },
  tab: { flex: 1, minHeight: 53, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: Radius.chip },
  marker: { height: 2, width: 13, borderRadius: Radius.full, position: 'absolute', top: 2 },
  sideMarker: { width: 3, height: 15, borderRadius: Radius.full, position: 'absolute', right: 8 },
  sidebar: { width: 208, gap: Spacing[2], borderRightWidth: 1, paddingHorizontal: Spacing[3], paddingVertical: Spacing[6] },
  logo: { marginBottom: Spacing[5], paddingLeft: Spacing[3] },
  desktopTab: { flexDirection: 'row', alignItems: 'center', minHeight: 49, gap: Spacing[3],
    paddingLeft: Spacing[3], borderRadius: Radius.chip },
})
