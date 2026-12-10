import { getSnapshot, mutate } from '../lib/store'
import { toDateKey } from '../lib/utils'
import type { StudySession } from '../types'

/**
 * 完成今日学习：把当前词库状态保存为一条会话快照。
 * 同一天重复点击会更新当天的记录，而不是新增，避免重复堆积。
 * 所有数据写入本地 localStorage，随「备份 JSON」一起导出。
 */
export function completeTodaySession(): StudySession {
  const db = getSnapshot()
  const now = new Date()
  const date = toDateKey(now)
  const session: StudySession = {
    id: `session-${date}`,
    date,
    completed_at: now.toISOString(),
    snapshot: {
      totalWords: db.words.length,
      activeWords: db.user_cards.filter((c) => c.status === 'active').length,
      reviewWords: db.user_cards.filter((c) => c.status === 'review').length,
      masteredWords: db.user_cards.filter((c) => c.status === 'mastered').length,
    },
  }

  mutate((draft) => {
    if (!Array.isArray(draft.study_sessions)) draft.study_sessions = []
    const existingIndex = draft.study_sessions.findIndex((s) => s.date === date)
    if (existingIndex >= 0) draft.study_sessions[existingIndex] = session
    else draft.study_sessions.push(session)
    // 只保留最近 90 天，避免本地数据无限增长
    if (draft.study_sessions.length > 90) {
      draft.study_sessions = draft.study_sessions.slice(-90)
    }
  })

  return session
}

/** 读取全部学习会话，按日期倒序 */
export function getStudySessions(): StudySession[] {
  const sessions = getSnapshot().study_sessions ?? []
  return [...sessions].sort((a, b) => b.date.localeCompare(a.date))
}

/** 获取最近一次完成的会话 */
export function getLastSession(): StudySession | null {
  const sessions = getStudySessions()
  return sessions[0] ?? null
}
