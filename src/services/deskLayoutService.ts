/**
 * 现实模式桌面布局服务。
 * 桌面上的卡片位置、角度、牌堆状态全部持久化在 localStorage 的 database 快照里，
 * 与学习状态（active / review / mastered）互不干扰。
 */
import { getSnapshot, mutate } from '../lib/store'
import type { DatabaseSnapshot, DeskCardView, DeskItem, DeskLayout } from '../types'
import { getCardViews } from './selectors'

/** 现实模式卡片尺寸（像素），与 RealityCard 保持一致 */
export const DESK_CARD_W = 172
export const DESK_CARD_H = 258

function hashOf(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) | 0
  return Math.abs(hash)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function emptyLayout(width: number, height: number): DeskLayout {
  return { items: [], canvas: { width, height }, removed: [] }
}

/** 按画布尺寸生成错落有致的网格散布位置 */
function makeGrid(wordIds: string[], width: number, height: number, startIndex = 0): DeskItem[] {
  const usableWidth = Math.max(DESK_CARD_W + 40, width - 36)
  const cols = Math.max(1, Math.floor((usableWidth + 16) / (DESK_CARD_W + 18)))
  const maxY = Math.max(18, height - DESK_CARD_H - 18)
  return wordIds.map((wordId, index) => {
    const slot = startIndex + index
    const h = hashOf(wordId)
    const rawY = 18 + Math.floor(slot / cols) * (DESK_CARD_H + 20) + ((h % 7) - 3) * 2
    return {
      wordId,
      x: 18 + (slot % cols) * (DESK_CARD_W + 18) + ((h % 5) - 2) * 3,
      y: Math.min(rawY, maxY),
      rotation: ((h % 7) - 3) * 1.3,
      inStack: false,
      stackOrder: slot,
    }
  })
}

/**
 * 进入现实模式时调用：清理已删除的词卡，把新增的 active 词卡放上桌面。
 * 用户手动摆放的位置绝不被覆盖。
 */
export function ensureDeskLayout(width: number, height: number): void {
  const db = getSnapshot()
  const layout = db.desk_layout ?? emptyLayout(width, height)
  const validWordIds = new Set(db.words.map((word) => word.id))
  const kept = layout.items.filter((item) => validWordIds.has(item.wordId))
  const known = new Set(kept.map((item) => item.wordId))
  const removed = new Set(layout.removed ?? [])
  const activeIds = getCardViews(db)
    .filter((card) => card.status === 'active')
    .map((card) => card.word_id)
  const fresh = activeIds.filter((id) => !known.has(id) && !removed.has(id))
  const items = [...kept, ...makeGrid(fresh, width, height, kept.length)]

  const changed =
    items.length !== layout.items.length ||
    items.some((item, index) => item.wordId !== layout.items[index]?.wordId)
  if (!changed && layout.canvas.width === width && layout.canvas.height === height) return

  mutate((next) => {
    next.desk_layout = { items, canvas: { width, height } }
  })
}

/** 根据布局顺序返回桌面卡片视图模型 */
export function getDeskCards(db: DatabaseSnapshot = getSnapshot()): DeskCardView[] {
  const layout = db.desk_layout
  if (!layout || layout.items.length === 0) return []
  const wordMap = new Map(db.words.map((word) => [word.id, word]))
  const ordered = [...db.words].sort((a, b) => a.created_at.localeCompare(b.created_at))
  const numberMap = new Map(ordered.map((word, index) => [word.id, index + 1]))
  return layout.items
    .map((item) => {
      const word = wordMap.get(item.wordId)
      return word ? ({ word, item, number: numberMap.get(word.id) ?? 0 } as DeskCardView) : null
    })
    .filter((entry): entry is DeskCardView => entry !== null)
}

/** 拖动结束时保存位置；toFront 表示提到最上层 */
export function moveDeskItem(wordId: string, x: number, y: number, rotation: number, toFront = true): void {
  mutate((db) => {
    const layout = db.desk_layout
    if (!layout) return
    const item = layout.items.find((entry) => entry.wordId === wordId)
    if (!item) return
    item.x = x
    item.y = y
    item.rotation = rotation
    if (toFront) layout.items = layout.items.filter((entry) => entry.wordId !== wordId).concat(item)
  })
}

/** 一键整理：所有卡片收拢成一叠扑克 */
export function tidyDesk(): void {
  mutate((db) => {
    const layout = db.desk_layout
    if (!layout) return
    layout.items.forEach((item, index) => {
      item.inStack = true
      item.stackOrder = index
    })
  })
}

/** 摊开：所有卡片重新按网格铺满桌面 */
export function spreadDesk(width: number, height: number): void {
  const items = getSnapshot().desk_layout?.items ?? []
  const positions = makeGrid(items.map((item) => item.wordId), width, height)
  mutate((db) => {
    const layout = db.desk_layout
    if (!layout) return
    layout.items.forEach((item, index) => {
      const position = positions[index]
      item.inStack = false
      item.x = position.x
      item.y = position.y
      item.rotation = position.rotation
      item.stackOrder = index
    })
  })
}

/** 像抽扑克一样从牌堆顶部抽出一张，返回被抽出的 wordId */
export function drawFromStack(width: number, height: number): string | null {
  const layout = getSnapshot().desk_layout
  if (!layout) return null
  const top = [...layout.items]
    .filter((item) => item.inStack)
    .sort((a, b) => b.stackOrder - a.stackOrder)[0]
  if (!top) return null

  const h = hashOf(top.wordId)
  const x = clamp(width / 2 - DESK_CARD_W / 2 + ((h % 7) - 3) * 16, 12, width - DESK_CARD_W - 12)
  const y = clamp(height / 2 - DESK_CARD_H / 2 + ((h % 5) - 2) * 16, 12, height - DESK_CARD_H - 12)

  mutate((db) => {
    const current = db.desk_layout
    if (!current) return
    const item = current.items.find((entry) => entry.wordId === top.wordId)
    if (!item) return
    item.inStack = false
    item.x = x
    item.y = y
    item.rotation = ((h % 5) - 2) * 3
    current.items = current.items.filter((entry) => entry.wordId !== top.wordId).concat(item)
  })
  return top.wordId
}

/** 把任意单词（含非 active）加入桌面；若已在桌面则移动到中央并置顶 */
export function addWordToDesk(wordId: string, width: number, height: number): 'added' | 'moved' {
  const h = hashOf(wordId)
  const x = clamp(width / 2 - DESK_CARD_W / 2 + ((h % 7) - 3) * 18, 12, width - DESK_CARD_W - 12)
  const y = clamp(height / 2 - DESK_CARD_H / 2 + ((h % 5) - 2) * 18, 12, height - DESK_CARD_H - 12)
  let result: 'added' | 'moved' = 'added'

  mutate((db) => {
    const layout = db.desk_layout ?? (db.desk_layout = emptyLayout(width, height))
    if (!layout.removed) layout.removed = []
    layout.removed = layout.removed.filter((id) => id !== wordId)
    const index = layout.items.findIndex((item) => item.wordId === wordId)
    if (index >= 0) {
      result = 'moved'
      const item = layout.items[index]
      item.inStack = false
      item.x = x
      item.y = y
      item.rotation = ((h % 5) - 2) * 3
      layout.items = layout.items.filter((_, i) => i !== index).concat(item)
    } else {
      layout.items.push({
        wordId,
        x,
        y,
        rotation: ((h % 5) - 2) * 3,
        inStack: false,
        stackOrder: layout.items.length,
      })
    }
  })
  return result
}

/** 从桌面收起一张卡片（不删除词库数据，重新进入不会自动放回） */
export function removeFromDesk(wordId: string): void {
  mutate((db) => {
    if (!db.desk_layout) return
    db.desk_layout.items = db.desk_layout.items.filter((item) => item.wordId !== wordId)
    if (!db.desk_layout.removed) db.desk_layout.removed = []
    if (!db.desk_layout.removed.includes(wordId)) db.desk_layout.removed.push(wordId)
  })
}

export function isOnDesk(wordId: string): boolean {
  return Boolean(getSnapshot().desk_layout?.items.some((item) => item.wordId === wordId))
}
