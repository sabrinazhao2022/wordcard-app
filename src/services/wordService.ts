import { getSnapshot, mutate } from '../lib/store'
import { normalizeWord, uid } from '../lib/utils'
import { LOCAL_USER_ID, type Example, type Word } from '../types'

export interface WordInput {
  word: string
  phonetic: string
  part_of_speech: string
  definition_zh: string
  definition_en: string
  collocations: string[]
  examples: Example[]
  deckIds: string[]
}

export function findDuplicate(word: string, excludeId?: string): Word | undefined {
  const normalized = normalizeWord(word)
  if (!normalized) return undefined
  return getSnapshot().words.find(
    (w) => normalizeWord(w.word) === normalized && w.id !== excludeId,
  )
}

export function addWord(input: WordInput): Word {
  const trimmed = input.word.trim()
  if (!trimmed) throw new Error('请输入英文单词')
  const duplicate = findDuplicate(trimmed)
  if (duplicate) throw new Error(`"${trimmed}" 已存在于词库中，可直接编辑该卡片`)

  let created!: Word
  mutate((db) => {
    const now = new Date().toISOString()
    created = {
      id: uid('word'),
      word: trimmed,
      phonetic: input.phonetic.trim(),
      part_of_speech: input.part_of_speech.trim(),
      definition_zh: input.definition_zh.trim(),
      definition_en: input.definition_en.trim(),
      collocations: input.collocations.filter(Boolean),
      examples: input.examples.filter((e) => e.en.trim()),
      created_at: now,
      updated_at: now,
    }
    db.words.push(created)
    db.user_cards.push({
      id: uid('card'),
      user_id: LOCAL_USER_ID,
      word_id: created.id,
      status: 'active',
      created_at: now,
      updated_at: now,
      mastered_at: null,
      last_reviewed_at: null,
    })
    input.deckIds.forEach((deckId) => {
      db.deck_words.push({
        id: uid('dw'),
        deck_id: deckId,
        word_id: created.id,
        created_at: now,
      })
    })
  })
  return created
}

export function updateWord(wordId: string, input: WordInput): void {
  const duplicate = findDuplicate(input.word, wordId)
  if (duplicate) throw new Error(`"${input.word.trim()}" 已存在于词库中`)

  mutate((db) => {
    const word = db.words.find((w) => w.id === wordId)
    if (!word) throw new Error('单词不存在')
    word.word = input.word.trim()
    word.phonetic = input.phonetic.trim()
    word.part_of_speech = input.part_of_speech.trim()
    word.definition_zh = input.definition_zh.trim()
    word.definition_en = input.definition_en.trim()
    word.collocations = input.collocations.filter(Boolean)
    word.examples = input.examples.filter((e) => e.en.trim())
    word.updated_at = new Date().toISOString()

    db.deck_words = db.deck_words.filter((dw) => dw.word_id !== wordId || input.deckIds.includes(dw.deck_id))
    input.deckIds.forEach((deckId) => {
      if (!db.deck_words.some((dw) => dw.deck_id === deckId && dw.word_id === wordId)) {
        db.deck_words.push({
          id: uid('dw'),
          deck_id: deckId,
          word_id: wordId,
          created_at: new Date().toISOString(),
        })
      }
    })
  })
}

/** 彻底删除单词及其全部学习记录（不可恢复，需 UI 二次确认） */
export function deleteWord(wordId: string): void {
  mutate((db) => {
    db.words = db.words.filter((w) => w.id !== wordId)
    const cardIds = db.user_cards.filter((c) => c.word_id === wordId).map((c) => c.id)
    db.user_cards = db.user_cards.filter((c) => c.word_id !== wordId)
    db.review_archives = db.review_archives.filter((a) => !cardIds.includes(a.user_card_id))
    const archiveIds = db.review_archives.map((a) => a.id)
    db.review_records = db.review_records.filter(
      (r) => !cardIds.includes(r.user_card_id) && !archiveIds.includes(r.review_archive_id),
    )
    db.deck_words = db.deck_words.filter((dw) => dw.word_id !== wordId)
  })
}

export function updateSettings(patch: Partial<{ showPhonetic: boolean; speechEnabled: boolean }>): void {
  mutate((db) => {
    db.settings = { ...db.settings, ...patch }
  })
}
