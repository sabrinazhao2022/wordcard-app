import { createContext, useContext } from 'react'
import type { CardView, PageId, Word } from '../types'

export interface UIContextValue {
  page: PageId
  setPage: (page: PageId) => void
  search: string
  setSearch: (value: string) => void
  openAddWord: () => void
  openEditWord: (word: Word) => void
  openRemove: (card: CardView) => void
  openImport: () => void
  openSettings: () => void
  openFinishSession: () => void
}

export const UIContext = createContext<UIContextValue | null>(null)

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext)
  if (!ctx) throw new Error('useUI 必须在 UIContext.Provider 内使用')
  return ctx
}
