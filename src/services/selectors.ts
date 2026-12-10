import type {
  ArchiveGroup,
  CardStatus,
  CardView,
  DatabaseSnapshot,
  Deck,
  StatisticsData,
} from '../types'
import { daysAgoKey, toDateKey } from '../lib/utils'
import { isDue } from './srsService'

/** 词卡 + 单词资料 的视图模型 */
export function getCardViews(db: DatabaseSnapshot): CardView[] {
  const wordMap = new Map(db.words.map((w) => [w.id, w]))
  return db.user_cards
    .map((card) => {
      const word = wordMap.get(card.word_id)
      return word ? ({ ...card, word } as CardView) : null
    })
    .filter((card): card is CardView => card !== null)
}

export function getCardsByStatus(db: DatabaseSnapshot, status: CardStatus): CardView[] {
  return getCardViews(db).filter((card) => card.status === status)
}

/** 每张卡的稳定编号（按词库创建顺序） */
export function getCardNumberMap(db: DatabaseSnapshot): Map<string, number> {
  const ordered = [...db.words].sort((a, b) => a.created_at.localeCompare(b.created_at))
  return new Map(ordered.map((word, index) => [word.id, index + 1]))
}

export interface DeckWithCount extends Deck {
  wordCount: number
}

export function getDecksWithCounts(db: DatabaseSnapshot): DeckWithCount[] {
  return db.decks
    .map((deck) => ({
      ...deck,
      wordCount: db.deck_words.filter((dw) => dw.deck_id === deck.id).length,
    }))
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
}

export function getWordsForDeck(db: DatabaseSnapshot, deckId: string): string[] {
  return db.deck_words.filter((dw) => dw.deck_id === deckId).map((dw) => dw.word_id)
}

/** Review 归档按日期分组，保留每次归档周期 */
export function getArchiveGroups(db: DatabaseSnapshot): ArchiveGroup[] {
  const cardMap = new Map(getCardViews(db).map((card) => [card.id, card]))
  const groups = new Map<string, ArchiveGroup>()

  db.review_archives.forEach((archive) => {
    const card = cardMap.get(archive.user_card_id)
    if (!card) return
    if (!groups.has(archive.archive_date)) {
      groups.set(archive.archive_date, {
        date: archive.archive_date,
        cards: [],
        archives: [],
      })
    }
    const group = groups.get(archive.archive_date)!
    group.archives.push(archive)
    // 同一天同一张卡可能因多次操作出现多条归档，视图上去重
    if (!group.cards.some((c) => c.id === card.id)) group.cards.push(card)
  })

  return Array.from(groups.values()).sort((a, b) => b.date.localeCompare(a.date))
}

export function getArchivesForCard(db: DatabaseSnapshot, userCardId: string) {
  return db.review_archives
    .filter((a) => a.user_card_id === userCardId)
    .sort((a, b) => b.archived_at.localeCompare(a.archived_at))
}

/** 今日到期需要复习的卡片（SRS next_review_at <= 今天，与归档日期无关） */
export function getDueCards(db: DatabaseSnapshot): CardView[] {
  const today = toDateKey()
  return getCardsByStatus(db, 'review').filter((card) => isDue(card, today))
}

function last14Days(): string[] {
  return Array.from({ length: 14 }, (_, i) => daysAgoKey(13 - i))
}

export function getStatistics(db: DatabaseSnapshot): StatisticsData {
  const statuses: CardStatus[] = ['active', 'review', 'mastered']
  const days = last14Days()

  const dailyAdded = days.map((date) => ({
    date,
    count: db.words.filter((w) => toDateKey(w.created_at) === date).length,
  }))

  const dailyReviewed = days.map((date) => ({
    date,
    count: db.review_records.filter((r) => toDateKey(r.reviewed_at) === date).length,
  }))

  return {
    totalWords: db.words.length,
    activeWords: db.user_cards.filter((c) => c.status === 'active').length,
    reviewWords: db.user_cards.filter((c) => c.status === 'review').length,
    masteredWords: db.user_cards.filter((c) => c.status === 'mastered').length,
    dailyAdded,
    dailyReviewed,
    statusDistribution: statuses.map((status) => ({
      status,
      count: db.user_cards.filter((c) => c.status === status).length,
    })),
  }
}
