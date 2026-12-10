import { useSyncExternalStore } from 'react'
import { getSnapshot, subscribe } from '../lib/store'
import type { DatabaseSnapshot } from '../types'

/** 订阅本地数据库快照，任何写操作都会触发组件更新 */
export function useDatabase(): DatabaseSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
