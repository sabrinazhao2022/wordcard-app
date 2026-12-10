/**
 * 间隔重复（Spaced Repetition）算法服务
 *
 * 重要概念区分（产品任务书明确要求）：
 * - Review Archive 的 archive_date = 卡片「首次/每次」进入 Review 的日期，是历史归档，永久保留不覆盖。
 * - 本服务的 next_review_at = 根据复习表现算出的「下次该复习」的日期，是一次性的当前提醒。
 * 二者完全独立：归档记录过去，SRS 指向未来。切勿混为一谈。
 *
 * 间隔阶梯：当天 → 1 → 3 → 7 → 14 → 30 天。
 */

import { addDaysKey, toDateKey } from '../lib/utils'
import type { ReviewResult, UserCard } from '../types'

/** 各阶段距离上次复习的天数；索引即 srs_stage（0-5） */
export const SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const
export const SRS_MAX_STAGE = SRS_INTERVAL_DAYS.length - 1

export interface SrsPreview {
  stage: number
  /** 下次复习日期 YYYY-MM-DD */
  nextReviewAt: string
  /** 该阶段的间隔天数 */
  intervalDays: number
}

/** 阶段 → 可读标签 */
export function stageLabel(stage: number): string {
  const days = SRS_INTERVAL_DAYS[clampStage(stage)]
  return days === 0 ? 'Today' : `${days}d`
}

function clampStage(stage: number): number {
  if (!Number.isFinite(stage)) return 0
  return Math.max(0, Math.min(SRS_MAX_STAGE, Math.trunc(stage)))
}

/**
 * 根据本次复习结果，推算新的 SRS 阶段与下次复习日期。
 * - remembered：前进一阶段（封顶 30 天）
 * - forgotten：回退到阶段 0（当天再复习）
 * fromDate 默认今天，便于测试与稳定表现。
 */
export function computeNextSrs(
  currentStage: number | undefined,
  result: ReviewResult,
  fromDate: string = toDateKey(),
): SrsPreview {
  const current = clampStage(currentStage ?? 0)
  const nextStage = result === 'remembered' ? Math.min(current + 1, SRS_MAX_STAGE) : 0
  const intervalDays = SRS_INTERVAL_DAYS[clampStage(nextStage)]
  return {
    stage: nextStage,
    nextReviewAt: addDaysKey(fromDate, intervalDays),
    intervalDays,
  }
}

/** 卡片今日是否到期需要复习（下次日期 <= 今天） */
export function isDue(card: UserCard, today: string = toDateKey()): boolean {
  if (card.status !== 'review') return false
  if (!card.next_review_at) return true // 旧数据无 SRS 字段，视为待复习
  return card.next_review_at <= today
}

/** 距离下次复习还差几天（负数表示已逾期；null 表示无 SRS 数据） */
export function daysUntilDue(card: UserCard, today: string = toDateKey()): number | null {
  if (!card.next_review_at) return null
  const a = new Date(`${card.next_review_at}T00:00:00`).getTime()
  const b = new Date(`${today}T00:00:00`).getTime()
  return Math.round((a - b) / 86400000)
}
