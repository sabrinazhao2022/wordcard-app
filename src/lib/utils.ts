import type { WordImportRow } from '../types'

/** 生成带前缀的唯一 ID */
export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

/** 本地日期转 YYYY-MM-DD（不使用 toISOString，避免 UTC 时区偏移） */
export function toDateKey(date: Date | string = new Date()): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** N 天前的日期键 */
export function daysAgoKey(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return toDateKey(d)
}

/** 从某日期键加上 N 天，返回 YYYY-MM-DD（N 可为负） */
export function addDaysKey(key: string, n: number): string {
  const d = new Date(`${key}T00:00:00`)
  d.setDate(d.getDate() + n)
  return toDateKey(d)
}

/** 日期键转可读格式：December 9, 2026 */
export function formatArchiveDate(key: string): string {
  const d = new Date(`${key}T00:00:00`)
  if (Number.isNaN(d.getTime())) return key
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

/** 日期键转短格式：Dec 9 */
export function formatShortDate(key: string): string {
  const d = new Date(`${key}T00:00:00`)
  if (Number.isNaN(d.getTime())) return key
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** 卡片编号：No. 001 */
export function cardNumber(index: number): string {
  return `No. ${String(index + 1).padStart(3, '0')}`
}

/** 解析 CSV 文本（支持引号包裹与逗号转义） */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  const src = text.replace(/^\uFEFF/, '')

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') {
        cell += '"'
        i += 1
      } else if (ch === '"') {
        inQuotes = false
      } else {
        cell += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell.trim())
      cell = ''
    } else if (ch === '\n') {
      row.push(cell.trim())
      if (row.some((v) => v !== '')) rows.push(row)
      row = []
      cell = ''
    } else if (ch !== '\r') {
      cell += ch
    }
  }
  row.push(cell.trim())
  if (row.some((v) => v !== '')) rows.push(row)
  return rows
}

const CSV_COLUMNS: (keyof WordImportRow)[] = [
  'word',
  'phonetic',
  'part_of_speech',
  'definition_zh',
  'definition_en',
  'collocations',
  'example_en',
  'example_zh',
  'decks',
]

/** CSV 表头（中文注释版，导入时按位置识别，同时兼容英文表头） */
export const CSV_HEADER = CSV_COLUMNS.join(',')

/** 把 CSV 行数组转成导入对象；首行若为表头则自动跳过 */
export function csvRowsToImportRows(rows: string[][]): WordImportRow[] {
  if (rows.length === 0) return []
  const first = rows[0].map((v) => v.toLowerCase())
  const looksLikeHeader = first.includes('word') && first.some((v) => v.includes('definition') || v.includes('释义'))
  const dataRows = looksLikeHeader ? rows.slice(1) : rows
  return dataRows
    .map((cells) => {
      const row: Record<string, string> = {}
      CSV_COLUMNS.forEach((key, i) => {
        row[key] = (cells[i] ?? '').trim()
      })
      return row as unknown as WordImportRow
    })
    .filter((r) => r.word)
}

/** 拆分搭配字段 */
export function splitList(value?: string): string[] {
  if (!value) return []
  return value
    .split(/[;|]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 触发浏览器下载 */
export function downloadText(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** 简单去重（大小写不敏感） */
export function normalizeWord(value: string): string {
  return value.trim().toLowerCase()
}
