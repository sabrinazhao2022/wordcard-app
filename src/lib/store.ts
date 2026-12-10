import type { DatabaseSnapshot } from '../types'
import { createSeedSnapshot } from './seed'

const STORAGE_KEY = 'wordcard:database:v1'

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

function load(): DatabaseSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DatabaseSnapshot
      if (parsed && parsed.version === 1 && Array.isArray(parsed.words)) {
        // 兼容旧数据：补齐后来新增的字段，绝不覆盖用户已有词库
        if (!Array.isArray(parsed.study_sessions)) parsed.study_sessions = []
        // 现实模式布局为后加的可选字段：缺失时给空布局，首次进入时按需初始化
        if (!parsed.desk_layout || !Array.isArray(parsed.desk_layout.items)) {
          parsed.desk_layout = { items: [], canvas: { width: 0, height: 0 }, removed: [] }
        }
        if (!Array.isArray(parsed.desk_layout.removed)) parsed.desk_layout.removed = []
        // SRS 字段为后加的可选字段：仅对缺失者补默认值，不动已有值
        parsed.user_cards?.forEach((card) => {
          if (card.srs_stage === undefined) card.srs_stage = 0
          if (card.next_review_at === undefined) {
            card.next_review_at = card.status === 'review' ? card.updated_at.slice(0, 10) : null
          }
        })
        return parsed
      }
    }
  } catch {
    // 数据损坏时回退到种子数据，避免白屏
  }
  const seeded = createSeedSnapshot()
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  } catch {
    // 隐私模式下 localStorage 不可写，仍可在内存中使用
  }
  return seeded
}

let snapshot: DatabaseSnapshot = load()
const listeners = new Set<() => void>()

export function getSnapshot(): DatabaseSnapshot {
  return snapshot
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notify(): void {
  listeners.forEach((listener) => listener())
}

/** 所有写操作的唯一入口：修改 → 持久化 → 通知订阅者 */
export function mutate(recipe: (draft: DatabaseSnapshot) => void): void {
  const next = clone(snapshot)
  recipe(next)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  snapshot = next
  notify()
}

/** 整体替换数据库（用于导入 / 重置） */
export function replaceSnapshot(next: DatabaseSnapshot): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  snapshot = next
  notify()
}

export function resetToSeed(): void {
  replaceSnapshot(createSeedSnapshot())
}

export function clearAllData(): void {
  replaceSnapshot({
    version: 1,
    words: [],
    user_cards: [],
    decks: [],
    deck_words: [],
    review_archives: [],
    review_records: [],
    settings: { showPhonetic: true, speechEnabled: true },
    study_sessions: [],
    desk_layout: { items: [], canvas: { width: 0, height: 0 }, removed: [] },
  })
}

export { STORAGE_KEY }
