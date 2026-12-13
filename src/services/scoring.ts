import type { Nutrition } from '@/services/fitness'

export function calculateVardxScore(
  intake: Nutrition,
  targets: { calories: number; protein: number; water: number },
  water: number,
  completedWorkout: boolean,
  workoutPlanned: boolean,
) {
  const calorieAdherence = intake.calories === 0 ? 0 : Math.max(0, 1 - Math.abs(intake.calories / targets.calories - 1))
  const proteinAdherence = Math.min(1, intake.protein / targets.protein)
  const waterAdherence = Math.min(1, water / targets.water)
  const adherence = calorieAdherence * 30 + proteinAdherence * 25 + waterAdherence * 25
  if (!workoutPlanned && !completedWorkout) return Math.round(adherence / 0.8)
  return Math.round(adherence + (completedWorkout ? 20 : 0))
}

export function currentStreak(completed: ReadonlySet<string>, now: Date, keyForDate: (date: Date) => string) {
  const date = new Date(now)
  if (!completed.has(keyForDate(date))) date.setDate(date.getDate() - 1)
  let length = 0
  while (completed.has(keyForDate(date))) {
    length += 1
    date.setDate(date.getDate() - 1)
  }
  return length
}
