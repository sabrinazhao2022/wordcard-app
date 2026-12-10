import { getSnapshot, mutate } from '../lib/store'
import { normalizeWord, uid } from '../lib/utils'
import { LOCAL_USER_ID, type Deck } from '../types'

function assertNameAvailable(name: string, excludeId?: string): void {
  const trimmed = name.trim()
  if (!trimmed) throw new Error('词汇集名称不能为空')
  const exists = getSnapshot().decks.some(
    (d) => normalizeWord(d.name) === normalizeWord(trimmed) && d.id !== excludeId,
  )
  if (exists) throw new Error(`"${trimmed}" 已存在`)
}

export function createDeck(name: string, description = ''): Deck {
  assertNameAvailable(name)
  let created!: Deck
  mutate((db) => {
    created = {
      id: uid('deck'),
      user_id: LOCAL_USER_ID,
      name: name.trim(),
      description: description.trim(),
      created_at: new Date().toISOString(),
    }
    db.decks.push(created)
  })
  return created
}

export function updateDeck(id: string, name: string, description = ''): void {
  assertNameAvailable(name, id)
  mutate((db) => {
    const deck = db.decks.find((d) => d.id === id)
    if (!deck) throw new Error('词汇集不存在')
    deck.name = name.trim()
    deck.description = description.trim()
  })
}

/** 仅删除词汇集本身及其关联，不删除其中的单词 */
export function deleteDeck(id: string): void {
  mutate((db) => {
    db.decks = db.decks.filter((d) => d.id !== id)
    db.deck_words = db.deck_words.filter((dw) => dw.deck_id !== id)
  })
}

export function addWordToDeck(deckId: string, wordId: string): void {
  mutate((db) => {
    if (!db.decks.some((d) => d.id === deckId)) throw new Error('词汇集不存在')
    if (!db.words.some((w) => w.id === wordId)) throw new Error('单词不存在')
    if (db.deck_words.some((dw) => dw.deck_id === deckId && dw.word_id === wordId)) return
    db.deck_words.push({
      id: uid('dw'),
      deck_id: deckId,
      word_id: wordId,
      created_at: new Date().toISOString(),
    })
  })
}

export function removeWordFromDeck(deckId: string, wordId: string): void {
  mutate((db) => {
    db.deck_words = db.deck_words.filter((dw) => !(dw.deck_id === deckId && dw.word_id === wordId))
  })
}

/** 找到或创建同名 Deck（用于导入） */
export function ensureDeck(name: string): string {
  const trimmed = name.trim()
  const existing = getSnapshot().decks.find((d) => normalizeWord(d.name) === normalizeWord(trimmed))
  if (existing) return existing.id
  return createDeck(trimmed).id
}
