import { Check, LogOut, Trophy } from 'lucide-react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { formatArchiveDate } from '../../lib/utils'
import type { StudySession } from '../../types'

interface FinishSessionDialogProps {
  open: boolean
  onClose: () => void
  session: StudySession | null
  totalDays: number
}

/**
 * 「完成今日学习」弹窗：纯展示层。
 * 进度快照由 App 层在点击按钮时通过 completeTodaySession() 保存后传入。
 */
export function FinishSessionDialog({ open, onClose, session, totalDays }: FinishSessionDialogProps) {
  const stats = session?.snapshot

  const handleExit = () => {
    // 浏览器通常不允许脚本关闭用户手动打开的标签页；
    // 尝试关闭，若被拒绝则用户仍可直接手动关闭（进度已保存）。
    window.close()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="今日学习完成"
      subtitle={session ? `${formatArchiveDate(session.date)} · 进度已保存到本机` : '保存今天的进度'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>继续学习</Button>
          <Button variant="primary" icon={<LogOut size={15} />} onClick={handleExit}>退出</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col items-center py-2 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-paper-mastered/20">
            <Trophy size={26} className="text-[#7C8F6E]" />
          </div>
          <p className="mt-3 font-serif text-lg font-semibold text-paper-ink">Well done.</p>
          <p className="mt-1 text-xs text-paper-muted">A little card. A lasting word.</p>
        </div>

        {stats && (
          <div className="grid grid-cols-2 gap-2">
            <StatBox label="词库总量" value={stats.totalWords} />
            <StatBox label="已掌握" value={stats.masteredWords} accent />
            <StatBox label="待复习" value={stats.reviewWords} />
            <StatBox label="进行中" value={stats.activeWords} />
          </div>
        )}

        <div className="flex items-start gap-2 rounded-md border border-paper-line bg-[#F3EFE6]/70 p-3 text-xs leading-relaxed text-[#6B6456]">
          <Check size={15} className="mt-0.5 shrink-0 text-[#7C8F6E]" />
          <span>
            所有改动已自动保存在这台电脑上，关闭或刷新页面都不会丢失。
            累计已记录 <strong className="text-paper-ink">{totalDays}</strong> 天学习。
            如担心清理浏览器数据，请在 Settings 里用「备份 JSON」导出一份。
          </span>
        </div>
        <p className="text-center text-[10px] text-paper-muted/70">
          点「退出」会尝试关闭页面；若浏览器阻止，直接关闭标签页即可，进度已保存。
        </p>
      </div>
    </Modal>
  )
}

function StatBox({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className="rounded-md border border-paper-line bg-white/50 px-3 py-3 text-center">
      <div className={`font-word text-2xl font-semibold ${accent ? 'text-[#7C8F6E]' : 'text-paper-ink'}`}>{value}</div>
      <div className="mt-1 text-[11px] text-paper-muted">{label}</div>
    </div>
  )
}
