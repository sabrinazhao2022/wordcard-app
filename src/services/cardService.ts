import { getSnapshot, mutate } from '../lib/store'
import { toDateKey, uid } from '../lib/utils'
import { LOCAL_USER_ID, type ReviewResult } from '../types'
import { computeNextSrs } from './srsService'

function closeOpenArchives(db: Parameters<Parameters<typeof mutate>[0]>[0], cardId: string, now: string): void {
  db.review_archives.forEach((archive) => {
    if (archive.user_card_id === cardId && archive.status === 'open') {
      archive.status = 'completed'
      archive.completed_at = now
    }
  })
}

/** 移入 Mastered：保留全部原始资料与学习历史 */
export function moveToMastered(cardId: string): void {
  mutate((db) => {
    const card = db.user_cards.find((c) => c.id === cardId)
    if (!card) throw new Error('词卡不存在')
    const now = new Date().toISOString()
    card.status = 'mastered'
    card.mastered_at = now
    card.updated_at = now
    closeOpenArchives(db, cardId, now)
  })
}

/**
 * 移入 Review Later。
 * 关键：仅当词卡此前不是 review 状态时创建新归档周期；
 * 历史归档永久保留，不会被覆盖。
 */
export function moveToReview(cardId: string): void {
  mutate((db) => {
    const card = db.user_cards.find((c) => c.id === cardId)
    if (!card) throw new Error('词卡不存在')
    const now = new Date().toISOString()
    const wasReview = card.status === 'review'
    card.status = 'review'
    card.updated_at = now
    if (!wasReview) {
      // 新的一轮复习：SRS 从阶段 0 开始，今日到期；归档日期独立记录，互不干扰
      card.srs_stage = 0
      card.next_review_at = toDateKey(now)
      db.review_archives.push({
        id: uid('arch'),
        user_id: LOCAL_USER_ID,
        user_card_id: cardId,
        archived_at: now,
        archive_date: toDateKey(now),
        completed_at: null,
        status: 'open',
      })
    }
  })
}

/** 重新激活：回到 Active 卡片墙 */
export function reactivateCard(cardId: string): void {
  mutate((db) => {
    const card = db.user_cards.find((c) => c.id === cardId)
    if (!card) throw new Error('词卡不存在')
    const now = new Date().toISOString()
    card.status = 'active'
    card.mastered_at = null
    card.updated_at = now
    closeOpenArchives(db, cardId, now)
  })
}

/**
 * 记录一次复习行为，不自动改变卡片状态。
 * 同时用间隔重复算法推进 srs_stage / next_review_at；
 * 归档周期（review_archives）只负责历史留痕，不会被本函数覆盖日期。
 */
export function recordReview(cardId: string, result: ReviewResult, notes = ''): void {
  mutate((db) => {
    const card = db.user_cards.find((c) => c.id === cardId)
    if (!card) throw new Error('词卡不存在')
    const now = new Date().toISOString()
    let archive = db.review_archives.find((a) => a.user_card_id === cardId && a.status === 'open')

    if (!archive) {
      // 兼容被重新激活后再次复习的情况：创建一个新的归档周期
      archive = {
        id: uid('arch'),
        user_id: LOCAL_USER_ID,
        user_card_id: cardId,
        archived_at: now,
        archive_date: toDateKey(now),
        completed_at: null,
        status: 'open',
      }
      db.review_archives.push(archive)
    }

    db.review_records.push({
      id: uid('rec'),
      user_id: LOCAL_USER_ID,
      user_card_id: cardId,
      review_archive_id: archive.id,
      reviewed_at: now,
      result,
      notes,
    })

    // 间隔重复：Got it 前进一步，Again 回到阶段 0（当天再复习）
    const next = computeNextSrs(card.srs_stage, result, toDateKey(now))
    card.srs_stage = next.stage
    card.next_review_at = next.nextReviewAt
    card.last_reviewed_at = now
    card.updated_at = now
  })
}

/** 归档是否在指定日期下有该词的开放周期 */
export function hasOpenArchive(cardId: string): boolean {
  return getSnapshot().review_archives.some((a) => a.user_card_id === cardId && a.status === 'open')
}
