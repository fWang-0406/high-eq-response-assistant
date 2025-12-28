import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface AppState {
  content: string
  intent: string
  relationship: { type: string; intimacy: string }
  analysis: { context: string; psychology: string } | null
  sessionId: string | null
  setAnalysisData: (data: Partial<AppState>) => void
  reset: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      content: '',
      intent: '',
      relationship: { type: 'friend', intimacy: 'neutral' },
      analysis: null,
      sessionId: null,
      setAnalysisData: (data) => set((state) => ({ ...state, ...data })),
      reset: () => set({ content: '', intent: '', relationship: { type: 'friend', intimacy: 'neutral' }, analysis: null, sessionId: null }),
    }),
    {
      name: 'app-storage',
    }
  )
)
