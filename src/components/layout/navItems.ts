import { BarChart3, FolderOpen, Layers3, RotateCcw, Sparkles } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { PageId } from '../../types'

export interface NavItem {
  id: PageId
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'desk', label: 'Desk', icon: Layers3 },
  { id: 'review', label: 'Review', icon: RotateCcw },
  { id: 'mastered', label: 'Mastered', icon: Sparkles },
  { id: 'decks', label: 'My Decks', icon: FolderOpen },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
]
