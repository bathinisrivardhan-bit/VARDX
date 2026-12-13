export const goals = ['Muscle Gain', 'Fat Loss', 'Weight Maintenance', 'General Fitness'] as const
export const activities = ['Light', 'Moderate', 'High'] as const
export const experience = ['Beginner', 'Intermediate', 'Advanced'] as const
export const diets = ['Non-vegetarian', 'Vegetarian', 'Vegan', 'Eggetarian', 'Custom'] as const
export const genders = ['Woman', 'Man', 'Other / prefer not to say'] as const
export const mealTypes = ['Breakfast', 'Lunch', 'Snacks', 'Dinner', 'Custom'] as const

export type Profile = {
  name: string
  age: number
  gender: typeof genders[number]
  height: number
  weight: number
  targetWeight: number
  goal: typeof goals[number]
  activity: typeof activities[number]
  experience: typeof experience[number]
  trainingDays: number
  duration: number
  diet: typeof diets[number]
  water: number
}

export type Exercise = {
  id: string
  name: string
  muscleGroup: string
  secondaryMuscles: string
  equipment: string
  difficulty: string
  instructions: string
  sets: number
  reps: number
  restSeconds: number
}

export type Workout = { id: string; name: string; exercises: Exercise[] }

const squat: Exercise = {
  id: 'squat', name: 'Goblet squat', muscleGroup: 'Quads', secondaryMuscles: 'Glutes and core',
  equipment: 'Dumbbell', difficulty: 'Beginner', sets: 3, reps: 10, restSeconds: 75,
  instructions: 'Hold a dumbbell near your chest. Bend at your hips and knees, then press through your feet to stand.',
}
const press: Exercise = {
  id: 'press', name: 'Dumbbell bench press', muscleGroup: 'Chest', secondaryMuscles: 'Triceps and shoulders',
  equipment: 'Dumbbells and bench', difficulty: 'Beginner', sets: 3, reps: 10, restSeconds: 75,
  instructions: 'Lie on the bench with your feet flat. Lower the dumbbells with control, then press them up.',
}
const row: Exercise = {
  id: 'row', name: 'One-arm dumbbell row', muscleGroup: 'Back', secondaryMuscles: 'Biceps and rear shoulders',
  equipment: 'Dumbbell and bench', difficulty: 'Beginner', sets: 3, reps: 10, restSeconds: 60,
  instructions: 'Support your free hand on the bench. Pull the weight toward your hip and lower it slowly. Repeat on both sides.',
}
const hinge: Exercise = {
  id: 'hinge', name: 'Dumbbell Romanian deadlift', muscleGroup: 'Hamstrings', secondaryMuscles: 'Glutes and core',
  equipment: 'Dumbbells', difficulty: 'Intermediate', sets: 3, reps: 10, restSeconds: 75,
  instructions: 'Keep your knees softly bent and move your hips back. Keep the weights close, then stand tall.',
}
const plank: Exercise = {
  id: 'dead-bug', name: 'Dead bug', muscleGroup: 'Core', secondaryMuscles: 'Hip flexors',
  equipment: 'Mat', difficulty: 'Beginner', sets: 3, reps: 8, restSeconds: 45,
  instructions: 'With your back supported on the mat, slowly extend opposite arm and leg, then alternate sides.',
}

export const exerciseCatalog = [squat, press, row, hinge, plank]

const templates: Workout[] = [
  { id: 'full-body', name: 'Full Body Strength', exercises: [squat, press, row, plank] },
  { id: 'upper', name: 'Upper Body Strength', exercises: [press, row, plank] },
  { id: 'lower', name: 'Lower Body Strength', exercises: [squat, hinge, plank] },
]

const trainingWeek: Record<number, number[]> = {
  1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6],
  5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [1, 2, 3, 4, 5, 6, 0],
}

export function personalize(profile: Profile) {
  const activityMultiplier = { Light: 1.375, Moderate: 1.55, High: 1.725 }[profile.activity]
  const adjustment = profile.goal === 'Muscle Gain' ? 250 : profile.goal === 'Fat Loss' ? -250 : 0
  const estimate = (offset: number) =>
    (10 * profile.weight + 6.25 * profile.height - 5 * profile.age + offset) * activityMultiplier + adjustment
  const estimatedCalories = profile.gender === 'Man' ? estimate(5)
    : profile.gender === 'Woman' ? estimate(-161) : (estimate(5) + estimate(-161)) / 2
  const calories = Math.max(1500, Math.round(estimatedCalories / 50) * 50)
  const protein = Math.min(Math.round(profile.weight * (profile.goal === 'Muscle Gain' ? 1.8 : 1.5)), Math.floor(calories * 0.35 / 4))
  const fat = Math.round(calories * 0.27 / 9)
  const carbs = Math.round((calories - protein * 4 - fat * 9) / 4)
  const days = trainingWeek[profile.trainingDays]
  const weeklyPlan = days.map((day, index) => {
    const template = days.length < 3 ? templates[0] : templates[index % templates.length]
    return {
      day,
      workout: {
        ...template,
        exercises: template.exercises.map(exercise => ({
          ...exercise,
          sets: profile.duration <= 30 ? 2 : profile.experience === 'Advanced' ? 4 : 3,
        })),
      },
    }
  })
  return { calories, protein, fat, carbs, fiber: 28, water: profile.water, weeklyPlan }
}

export type Nutrition = { calories: number; protein: number; carbs: number; fat: number; fiber: number }
export type Meal = Nutrition & { id: string; name: string; meal: string; quantity: number; unit: string; at: string }
export type WaterEntry = { id: string; ml: number; at: string }
export type WeightEntry = { id: string; kg: number; at: string }
export type WorkoutSet = { exerciseId: string; set: number; weight: number; reps: number }
export type WorkoutSession = {
  id: string
  day: string
  workout: Workout
  startedAt: string
  completedAt?: string
  sets: WorkoutSet[]
}
export type Task = { id: string; time: string; name: string; repeat: boolean; day: string; done: string[] }

export function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function previousDays(date: Date, length: number) {
  return Array.from({ length }, (_, index) => {
    const day = new Date(date)
    day.setDate(day.getDate() - (length - 1 - index))
    return day
  })
}

export function summary(meals: Meal[]) {
  return meals.reduce<Nutrition>((total, meal) => ({
    calories: total.calories + meal.calories,
    protein: total.protein + meal.protein,
    carbs: total.carbs + meal.carbs,
    fat: total.fat + meal.fat,
    fiber: total.fiber + meal.fiber,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 })
}

export function defaultSchedule(now: Date): Task[] {
  const defaults = [['07:30', 'Breakfast'], ['09:00', 'Hydration check'], ['13:00', 'Lunch'],
    ['18:00', 'Training or recovery'], ['20:00', 'Dinner'], ['22:30', 'Wind down']]
  return defaults.map(([time, name], index) => ({
    id: 'routine-' + index, time, name, day: dayKey(now), repeat: true, done: [],
  }))
}
