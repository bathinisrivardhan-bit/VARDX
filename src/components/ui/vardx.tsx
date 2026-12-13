import type { ReactNode } from 'react'
import { useEffect } from 'react'
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextStyle, type ViewProps, type ViewStyle,
} from 'react-native'
import Animated, {
  FadeInUp, ReduceMotion, useAnimatedProps, useAnimatedStyle, useReducedMotion,
  useSharedValue, withSpring, withTiming,
} from 'react-native-reanimated'
import Svg, { Circle } from 'react-native-svg'

import { Colors, Fonts, Radius, Spacing, type ThemeColor } from '@/constants/theme'
import { useTheme } from '@/hooks/use-theme'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

type CopyKind = 'display' | 'section' | 'number' | 'body' | 'label' | 'caption'

export function Copy({ children, kind = 'body', tone = 'textPrimary', inverse, style }: {
  children: ReactNode
  kind?: CopyKind
  tone?: ThemeColor
  inverse?: boolean
  style?: StyleProp<TextStyle>
}) {
  const theme = useTheme()
  return <Text style={[styles[kind], { color: (inverse ? Colors.dark : theme)[tone] }, style]}>{children}</Text>
}

export function Reveal({ children, order = 0, style }: {
  children: ReactNode
  order?: number
  style?: StyleProp<ViewStyle>
}) {
  return <Animated.View entering={FadeInUp.delay(order * 65).duration(375).reduceMotion(ReduceMotion.System)} style={style}>
    {children}
  </Animated.View>
}

export function Button({ label, onPress, secondary = false, disabled = false, icon, style }: {
  label: string
  onPress: () => void
  secondary?: boolean
  disabled?: boolean
  icon?: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const theme = useTheme()
  const reduceMotion = useReducedMotion()
  const scale = useSharedValue(1)
  const motion = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  function press(pressed: boolean) {
    scale.value = reduceMotion ? 1 : withSpring(pressed ? 0.965 : 1, { damping: 18, stiffness: 320 })
  }
  return <Animated.View style={[motion, style]}>
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }}
      disabled={disabled} onPress={onPress} onPressIn={() => press(true)} onPressOut={() => press(false)}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: secondary ? theme.surfaceSecondary : theme.accent,
          borderColor: secondary ? theme.borderStrong : theme.accent,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
      ]}>
      <Copy kind="label" tone={secondary ? 'textPrimary' : 'onAccent'}>{label}</Copy>{icon}
    </Pressable>
  </Animated.View>
}

export function Panel({ children, style, ...props }: ViewProps) {
  const theme = useTheme()
  return <View {...props} style={[styles.panel, { backgroundColor: theme.surface, borderColor: theme.border }, style]}>{children}</View>
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  const theme = useTheme()
  return <View style={styles.field}>
    <Copy kind="label">{label}</Copy>
    <TextInput {...props} accessibilityLabel={label} placeholderTextColor={theme.textSecondary}
      style={[styles.input, { color: theme.textPrimary, backgroundColor: theme.surfaceSecondary,
        borderColor: theme.borderStrong }, props.style]} />
  </View>
}

export function Choices<T extends string>({ label, options, value, onChange }: {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  const theme = useTheme()
  return <View style={styles.field}>
    <Copy kind="label">{label}</Copy>
    <View style={styles.wrap}>
      {options.map(option => {
        const selected = option === value
        return <Pressable key={option} onPress={() => onChange(option)} accessibilityRole="button"
          accessibilityState={{ selected }} accessibilityLabel={option}
          style={[styles.chip, { backgroundColor: selected ? theme.accent : theme.surfaceSecondary,
            borderColor: selected ? theme.accent : theme.borderStrong }]}>
          <Copy kind="caption" tone={selected ? 'onAccent' : 'textPrimary'}>{option}</Copy>
        </Pressable>
      })}
    </View>
  </View>
}

export function Meter({ fraction, label }: { fraction: number; label: string }) {
  const theme = useTheme()
  const progress = useSharedValue(0)
  useEffect(() => {
    progress.value = withTiming(Math.max(0, Math.min(1, fraction)), { duration: 560, reduceMotion: ReduceMotion.System })
  }, [fraction, progress])
  const animatedStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }))
  return <View accessibilityRole="progressbar" accessibilityLabel={label}
    accessibilityValue={{ min: 0, max: 100, now: Math.round(Math.max(0, Math.min(1, fraction)) * 100) }}
    style={[styles.meter, { backgroundColor: theme.border }]}>
    <Animated.View style={[styles.fill, { backgroundColor: theme.accentText }, animatedStyle]} />
  </View>
}

export function Ring({ fraction, size = 124, children }: { fraction: number; size?: number; children: ReactNode }) {
  const theme = useTheme()
  const radius = 52
  const distance = 2 * Math.PI * radius
  const progress = useSharedValue(0)
  useEffect(() => {
    progress.value = withTiming(Math.max(0, Math.min(1, fraction)), { duration: 720, reduceMotion: ReduceMotion.System })
  }, [fraction, progress])
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: distance * (1 - progress.value) }))
  return <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Svg width={size} height={size} viewBox="0 0 120 120" style={StyleSheet.absoluteFill} accessibilityElementsHidden>
      <Circle cx="60" cy="60" r={radius} fill="none" stroke={theme.border} strokeWidth={7} />
      <AnimatedCircle cx="60" cy="60" r={radius} fill="none" stroke={theme.accentText} strokeWidth={7}
        rotation={-90} origin="60,60" strokeLinecap="round" strokeDasharray={distance}
        animatedProps={animatedProps} />
    </Svg>
    {children}
  </View>
}

export function Screen({ children }: { children: ReactNode }) {
  return <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}
    showsVerticalScrollIndicator={false}>
    <View style={styles.content}>{children}</View>
  </ScrollView>
}

export function Empty({ title, detail }: { title: string; detail: string }) {
  return <Panel><Copy kind="label">{title}</Copy><Copy tone="textSecondary">{detail}</Copy></Panel>
}

export function ErrorText({ children }: { children: string }) {
  return <Text accessibilityRole="alert" style={[styles.body, { color: useTheme().danger }]}>{children}</Text>
}

export const layout = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing[3] },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing[3] },
  stack: { gap: Spacing[4] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[3] },
  half: { flexGrow: 1, flexBasis: '46%', minWidth: 0 },
  flex: { flex: 1, minWidth: 0 },
})

const styles = StyleSheet.create({
  display: { fontFamily: Fonts.display, fontSize: 64, lineHeight: 62, letterSpacing: -0.5 },
  section: { fontFamily: Fonts.display, fontSize: 34, lineHeight: 35, letterSpacing: 0.25 },
  number: { fontFamily: Fonts.display, fontSize: 42, lineHeight: 44, fontVariant: ['tabular-nums'] },
  body: { fontFamily: Fonts.regular, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: Fonts.strong, fontSize: 15, lineHeight: 21 },
  caption: { fontFamily: Fonts.medium, fontSize: 12, lineHeight: 17 },
  panel: { padding: Spacing[4], borderWidth: 1, borderRadius: Radius.card, gap: Spacing[2] },
  field: { gap: Spacing[2] },
  input: { minHeight: 50, borderWidth: 1, borderRadius: Radius.chip, padding: Spacing[3],
    fontFamily: Fonts.regular, fontSize: 16 },
  chip: { minHeight: 42, justifyContent: 'center', paddingHorizontal: Spacing[3], paddingVertical: Spacing[2],
    borderWidth: 1, borderRadius: Radius.full },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2] },
  button: { minHeight: 51, borderWidth: 1, borderRadius: Radius.chip, alignItems: 'center',
    justifyContent: 'center', gap: Spacing[2], flexDirection: 'row', paddingHorizontal: Spacing[3] },
  meter: { height: 7, borderRadius: Radius.full, overflow: 'hidden' },
  fill: { height: 7, borderRadius: Radius.full },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: { width: '100%', maxWidth: 900, paddingHorizontal: Spacing[4], paddingVertical: Spacing[5], gap: Spacing[5] },
})
