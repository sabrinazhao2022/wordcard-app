import { mutate } from '../lib/store'
import { CSV_HEADER, csvRowsToImportRows, downloadText, normalizeWord, parseCsv, splitList, uid } from '../lib/utils'
import { LOCAL_USER_ID, type DatabaseSnapshot, type Example, type Word, type WordImportRow } from '../types'

export interface ImportResult {
  added: number
  skipped: number
  errors: string[]
}

function toCollocations(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean)
  if (typeof value === 'string') return splitList(value)
  return []
}

function toExamples(value: unknown): Example[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === 'string') return { en: item.trim(), zh: '' }
        if (item && typeof item === 'object') {
          const obj = item as Record<string, unknown>
          return {
            en: String(obj.en ?? obj.english ?? obj.example ?? '').trim(),
            zh: String(obj.zh ?? obj.chinese ?? obj.translation ?? '').trim(),
          }
        }
        return { en: '', zh: '' }
      })
      .filter((example) => example.en)
  }
  if (typeof value === 'string') {
    return value
      .split(/\n|;\|/)
      .map((line) => {
        const [en, zh] = line.split(/\s*\|\s*/)
        return { en: (en ?? '').trim(), zh: (zh ?? '').trim() }
      })
      .filter((example) => example.en)
  }
  return []
}

function toDeckIds(value: unknown, db: DatabaseSnapshot): string[] {
  const names = Array.isArray(value) ? value.map(String) : splitList(String(value ?? ''))
  return names.filter(Boolean).map((name) => ensureDeckInDraft(db, name))
}

/** 在 draft 内找或建 deck（导入时批量操作使用） */
function ensureDeckInDraft(db: DatabaseSnapshot, name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return ''
  const existing = db.decks.find((d) => normalizeWord(d.name) === normalizeWord(trimmed))
  if (existing) return existing.id
  const id = uid('deck')
  db.decks.push({
    id,
    user_id: LOCAL_USER_ID,
    name: trimmed,
    description: '',
    created_at: new Date().toISOString(),
  })
  return id
}

/** 批量导入；跳过重复词，返回详细结果 */
export function importRows(rows: WordImportRow[], defaultDeckIds: string[] = []): ImportResult {
  const result: ImportResult = { added: 0, skipped: 0, errors: [] }
  const validRows = rows.filter((row) => row.word && row.word.trim())
  if (validRows.length === 0) return result

  mutate((db) => {
    const existing = new Set(db.words.map((w) => normalizeWord(w.word)))
    validRows.forEach((row, index) => {
      const name = row.word.trim()
      const key = normalizeWord(name)
      if (existing.has(key)) {
        result.skipped += 1
        return
      }
      try {
        const now = new Date().toISOString()
        const inferredDecks = toDeckIds(row.decks, db).filter(Boolean)
        const deckIds = Array.from(new Set([...defaultDeckIds, ...inferredDecks]))
        const word: Word = {
          id: uid('word'),
          word: name,
          phonetic: (row.phonetic ?? '').trim(),
          part_of_speech: (row.part_of_speech ?? '').trim(),
          definition_zh: (row.definition_zh ?? '').trim(),
          definition_en: (row.definition_en ?? '').trim(),
          collocations: toCollocations(row.collocations),
          examples: toExamples(row.example_en || row.example_zh ? [
            { en: row.example_en ?? '', zh: row.example_zh ?? '' },
          ] : []),
          created_at: now,
          updated_at: now,
        }
        db.words.push(word)
        db.user_cards.push({
          id: uid('card'),
          user_id: LOCAL_USER_ID,
          word_id: word.id,
          status: 'active',
          created_at: now,
          updated_at: now,
          mastered_at: null,
          last_reviewed_at: null,
        })
        deckIds.forEach((deckId) => {
          db.deck_words.push({
            id: uid('dw'),
            deck_id: deckId,
            word_id: word.id,
            created_at: now,
          })
        })
        existing.add(key)
        result.added += 1
      } catch (error) {
        result.errors.push(`第 ${index + 1} 行「${name}」：${error instanceof Error ? error.message : '未知错误'}`)
      }
    })
  })
  return result
}

/** 纯文本：一行一个单词，也兼容 "word | 释义" 形式 */
export function importPlainText(text: string, defaultDeckIds: string[] = []): ImportResult {
  const rows: WordImportRow[] = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s*[|｜]\s*/)
      return { word: parts[0], definition_zh: parts[1] ?? '' }
    })
  return importRows(rows, defaultDeckIds)
}

/** 解析标准 CSV 文本 */
export function importCsv(text: string, defaultDeckIds: string[] = []): ImportResult {
  return importRows(csvRowsToImportRows(parseCsv(text)), defaultDeckIds)
}

/** 解析 JSON 词典：支持数组或 { words: [...] } */
export function importJson(text: string, defaultDeckIds: string[] = []): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { added: 0, skipped: 0, errors: ['JSON 解析失败，请检查文件格式'] }
  }
  const list = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { words?: unknown }).words)
      ? (parsed as { words: unknown[] }).words
      : []
  if (list.length === 0) {
    return { added: 0, skipped: 0, errors: ['JSON 中未找到单词数组'] }
  }
  const rows: WordImportRow[] = list.map((item) => {
    if (typeof item === 'string') return { word: item }
    if (!item || typeof item !== 'object') return { word: '' }
    const obj = item as Record<string, unknown>
    return {
      word: String(obj.word ?? obj.term ?? ''),
      phonetic: String(obj.phonetic ?? obj.ipa ?? ''),
      part_of_speech: String(obj.part_of_speech ?? obj.pos ?? ''),
      definition_zh: String(obj.definition_zh ?? obj.zh ?? ''),
      definition_en: String(obj.definition_en ?? obj.en ?? ''),
      collocations: Array.isArray(obj.collocations) ? obj.collocations.join('; ') : String(obj.collocations ?? ''),
      example_en: Array.isArray(obj.examples) ? String((obj.examples[0] as Record<string, unknown>)?.en ?? '') : String(obj.example_en ?? ''),
      example_zh: Array.isArray(obj.examples) ? String((obj.examples[0] as Record<string, unknown>)?.zh ?? '') : String(obj.example_zh ?? ''),
      decks: Array.isArray(obj.decks) ? obj.decks.join(',') : String(obj.decks ?? ''),
    }
  })
  return importRows(rows, defaultDeckIds)
}

/** 导出为 CSV（可用 Excel / 表格软件打开） */
export function exportCsv(db: DatabaseSnapshot): string {
  const deckNamesByWord = new Map<string, string[]>()
  db.deck_words.forEach((dw) => {
    const deck = db.decks.find((d) => d.id === dw.deck_id)
    if (!deck) return
    const list = deckNamesByWord.get(dw.word_id) ?? []
    list.push(deck.name)
    deckNamesByWord.set(dw.word_id, list)
  })

  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`
  const header = CSV_HEADER.split(',').map(escape).join(',')
  const lines = db.words.map((w) => {
    return [
      w.word,
      w.phonetic,
      w.part_of_speech,
      w.definition_zh,
      w.definition_en,
      w.collocations.join('; '),
      w.examples.map((e) => e.en).join('\n'),
      w.examples.map((e) => e.zh).join('\n'),
      (deckNamesByWord.get(w.id) ?? []).join(','),
    ].map(escape).join(',')
  })
  return [header, ...lines].join('\n')
}

/** 导出完整 JSON（含全部字段与学习状态，可再导入） */
export function exportJson(db: DatabaseSnapshot): string {
  return JSON.stringify(db, null, 2)
}

export function downloadCsv(db: DatabaseSnapshot): void {
  downloadText('wordcard-vocabulary.csv', exportCsv(db), 'text/csv;charset=utf-8')
}

export function downloadJson(db: DatabaseSnapshot): void {
  downloadText('wordcard-backup.json', exportJson(db), 'application/json;charset=utf-8')
}

