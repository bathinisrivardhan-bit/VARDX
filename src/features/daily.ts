import { dayKey, personalize, summary } from '@/services/fitness'
import { calculateVardxScore } from '@/services/scoring'
import { isToday, useFitness } from '@/state/fitness-store'

export function useDaily() {
  const fitness = useFitness()
  const { records, now } = fitness
  const profile = records.profile!
  const targets = personalize(profile)
  const today = dayKey(now)
  const meals = records.meals.filter(item => isToday(item.at, now))
  const water = records.water.filter(item => isToday(item.at, now))
  const consumed = summary(meals)
  const waterMl = water.reduce((total, item) => total + item.ml, 0)
  const planned = targets.weeklyPlan.find(({ day }) => day === now.getDay())?.workout
  const sessions = records.workouts.filter(session => session.day === today)
  const completed = sessions.some(session => session.completedAt)
  const score = calculateVardxScore(consumed, targets, waterMl, completed, Boolean(planned))
  return { ...fitness, profile, targets, today, meals, water, consumed, waterMl, planned, sessions, completed, score }
}
