import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'

import { dayKey, type Meal, type Profile, type Task, type WaterEntry, type WeightEntry, type Workout, type WorkoutSession } from '@/services/fitness'

type Records = {
  profile: Profile | null
  meals: Meal[]
  water: WaterEntry[]
  weight: WeightEntry[]
  workouts: WorkoutSession[]
  customWorkouts: Workout[]
  tasks: Task[]
}

const storageKey = 'vardx:personal:v1'
const empty: Records = { profile: null, meals: [], water: [], weight: [], workouts: [], customWorkouts: [], tasks: [] }
type FitnessContextValue = {
  records: Records
  now: Date
  ready: boolean
  loadError: boolean
  saveError: boolean
  update: (change: (records: Records) => Records) => void
  retry: () => void
}
const FitnessContext = createContext<FitnessContextValue | null>(null)

export function FitnessProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<Records>(empty)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [reload, setReload] = useState(0)
  const [now, setNow] = useState(() => new Date())
  const current = useRef(records)
  const queue = useRef(Promise.resolve())
  const revision = useRef(0)

  useEffect(() => {
    let active = true
    AsyncStorage.getItem(storageKey).then(saved => {
      if (!active) return
      const restored = saved ? { ...empty, ...JSON.parse(saved) } : empty
      current.current = restored
      setRecords(restored)
      setLoadError(false)
      setReady(true)
    }).catch(() => {
      if (active) setLoadError(true)
    })
    return () => { active = false }
  }, [reload])

  useEffect(() => {
    const refresh = () => setNow(new Date())
    const timer = setInterval(refresh, 1000 * 20)
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh()
    })
    return () => {
      clearInterval(timer)
      subscription.remove()
    }
  }, [])

  function persist(next: Records) {
    const version = ++revision.current
    queue.current = queue.current
      .then(() => AsyncStorage.setItem(storageKey, JSON.stringify(next)))
      .then(() => { if (version === revision.current) setSaveError(false) })
      .catch(() => { if (version === revision.current) setSaveError(true) })
  }

  function update(change: (records: Records) => Records) {
    const next = change(current.current)
    current.current = next
    setRecords(next)
    persist(next)
  }

  function retry() {
    if (ready) persist(current.current)
    else setReload(value => value + 1)
  }

  return <FitnessContext.Provider value={{ records, now, ready, loadError, saveError, update, retry }}>
    {children}
  </FitnessContext.Provider>
}

export function useFitness() {
  const context = useContext(FitnessContext)
  if (!context) throw new Error('FitnessProvider is missing')
  return context
}

export function isToday(timestamp: string, now: Date) {
  return dayKey(new Date(timestamp)) === dayKey(now)
}

let sequence = 0
export function entryId() {
  sequence += 1
  return Date.now().toString(36) + '-' + sequence.toString(36)
}
