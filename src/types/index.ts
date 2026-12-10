/**
 * WORDCARD 数据模型
 * 字段命名与未来 Supabase 表结构保持一致，便于 Phase 2 平滑迁移。
 * 本地版本使用 localStorage 持久化，user_id 固定为 LOCAL_USER_ID。
 */

export const LOCAL_USER_ID = 'local-user'

export type PageId = 'desk' | 'review' | 'mastered' | 'decks' | 'statistics'

export type CardStatus = 'active' | 'review' | 'mastered'
export type ArchiveStatus = 'open' | 'completed'
export type ReviewResult = 'forgotten' | 'remembered'

/** 单词基础资料 —— 对应 words 表 */
export interface Word {
  id: string
  word: string
  phonetic: string
  part_of_speech: string
  definition_zh: string
  definition_en: string
  /** 常用搭配，每条一项 */
  collocations: string[]
  /** 英文例句 + 中文翻译 */
  examples: Example[]
  created_at: string
  updated_at: string
}

export interface Example {
  en: string
  zh: string
}

/** 用户词卡学习状态 —— 对应 user_cards 表 */
export interface UserCard {
  id: string
  user_id: string
  word_id: string
  status: CardStatus
  created_at: string
  updated_at: string
  mastered_at: string | null
  last_reviewed_at: string | null
  /** 间隔重复阶段索引 0-5，对应 SRS_INTERVAL_DAYS；仅 review 状态有意义（可选，兼容旧数据） */
  srs_stage?: number
  /** 下次应复习日期 YYYY-MM-DD（可选，兼容旧数据） */
  next_review_at?: string | null
}

/** 词汇集 —— 对应 decks 表 */
export interface Deck {
  id: string
  user_id: string
  name: string
  description: string
  created_at: string
}

/** 词汇集与单词关联 —— 对应 deck_words 表 */
export interface DeckWord {
  id: string
  deck_id: string
  word_id: string
  created_at: string
}

/**
 * Review 归档周期 —— 对应 review_archives 表
 * 关键点：同一个单词每次重新进入 Review 都会产生一条新归档，历史不覆盖。
 */
export interface ReviewArchive {
  id: string
  user_id: string
  user_card_id: string
  archived_at: string
  /** YYYY-MM-DD，按天归档 */
  archive_date: string
  completed_at: string | null
  status: ArchiveStatus
}

/** 复习行为记录 —— 对应 review_records 表 */
export interface ReviewRecord {
  id: string
  user_id: string
  user_card_id: string
  review_archive_id: string
  reviewed_at: string
  result: ReviewResult
  notes: string
}

/** 应用设置 */
export interface AppSettings {
  showPhonetic: boolean
  speechEnabled: boolean
}

/** 每日学习会话快照 —— 点击「完成今日学习」时保存，全部本地存储 */
export interface StudySession {
  id: string
  /** YYYY-MM-DD */
  date: string
  /** ISO 完成时间 */
  completed_at: string
  /** 完成时的词库状态快照 */
  snapshot: {
    totalWords: number
    activeWords: number
    reviewWords: number
    masteredWords: number
  }
}

/** 现实模式：桌面上单张卡片的位置、角度与牌堆状态 */
export interface DeskItem {
  /** 对应 word.id */
  wordId: string
  x: number
  y: number
  /** 倾斜角度（度） */
  rotation: number
  /** true = 收拢在牌堆中；false = 摊开在桌面 */
  inStack: boolean
  /** 牌堆顺序，越大越靠上 */
  stackOrder: number
}

/** 现实模式桌面布局，整体持久化 */
export interface DeskLayout {
  items: DeskItem[]
  canvas: { width: number; height: number }
  /** 用户主动从桌面收起的卡片，避免重新进入时自动回到桌面 */
  removed?: string[]
}

/** 数据库快照，整体序列化到 localStorage */
export interface DatabaseSnapshot {
  version: number
  words: Word[]
  user_cards: UserCard[]
  decks: Deck[]
  deck_words: DeckWord[]
  review_archives: ReviewArchive[]
  review_records: ReviewRecord[]
  settings: AppSettings
  /** 每日完成学习的会话记录（可选，兼容旧数据） */
  study_sessions?: StudySession[]
  /** 现实模式桌面布局（可选，兼容旧数据） */
  desk_layout?: DeskLayout
}

/** 现实桌面上的一张卡片视图 */
export interface DeskCardView {
  word: Word
  item: DeskItem
  number: number
}

/** UI 层视图模型：词卡 + 单词资料 */
export interface CardView extends UserCard {
  word: Word
}

/** 归档日期分组 */
export interface ArchiveGroup {
  date: string
  cards: CardView[]
  archives: ReviewArchive[]
}

/** 统计视图模型 */
export interface StatisticsData {
  totalWords: number
  activeWords: number
  reviewWords: number
  masteredWords: number
  dailyAdded: { date: string; count: number }[]
  dailyReviewed: { date: string; count: number }[]
  statusDistribution: { status: CardStatus; count: number }[]
}

/** 导入用的扁平行结构（CSV / JSON 通用） */
export interface WordImportRow {
  word: string
  phonetic?: string
  part_of_speech?: string
  definition_zh?: string
  definition_en?: string
  /** CSV 中用 ; 或 | 分隔 */
  collocations?: string
  example_en?: string
  example_zh?: string
  /** 逗号分隔的 deck 名称；不存在时自动创建 */
  decks?: string
}
