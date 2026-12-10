import { ArrowUpRight, CheckCircle2, RotateCcw, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { useToast } from '../ui/Toast'
import { moveToMastered, moveToReview } from '../../services/cardService'
import type { CardView } from '../../types'

interface RemoveDialogProps {
  card: CardView | null
  onClose: () => void
}

interface OptionProps {
  icon: ReactNode
  title: string
  description: string
  accent: string
  onClick: () => void
}

function Option({ icon, title, description, accent, onClick }: OptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-start gap-3 rounded-md border border-paper-line bg-[#FAF7EF] p-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-paper-muted hover:shadow-card ${accent}`}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-paper-ink">{title}</span>
        <span className="mt-0.5 block text-xs leading-relaxed text-paper-muted">{description}</span>
      </span>
      <ArrowUpRight size={14} className="ml-auto mt-1 shrink-0 text-paper-muted/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </button>
  )
}

export function RemoveDialog({ card, onClose }: RemoveDialogProps) {
  const { toast } = useToast()

  const handle = (action: 'mastered' | 'review') => {
    if (!card) return
    try {
      if (action === 'mastered') {
        moveToMastered(card.id)
        toast(`「${card.word.word}」已移入 Mastered`, 'success')
      } else {
        moveToReview(card.id)
        toast(`「${card.word.word}」已加入今日 Review 归档`, 'success')
      }
      onClose()
    } catch (error) {
      toast(error instanceof Error ? error.message : '操作失败', 'error')
    }
  }

  return (
    <Modal
      open={!!card}
      onClose={onClose}
      title="Remove from Desk"
      subtitle="选择这张卡片的去向"
      size="sm"
    >
      {card && (
        <div className="space-y-4">
          <div className="rounded-md border border-paper-line bg-[#F3EFE6]/70 px-4 py-3">
            <div className="font-word text-2xl font-semibold leading-tight text-paper-ink">{card.word.word}</div>
            {card.word.definition_zh && <div className="mt-1 text-xs text-[#6B6456]">{card.word.definition_zh}</div>}
          </div>

          <p className="text-[11px] leading-relaxed text-paper-muted">
            Remove 不是删除。无论选择哪一项，原始单词资料与学习历史都会完整保留。
          </p>

          <div className="space-y-2.5">
            <Option
              icon={<CheckCircle2 size={18} className="text-paper-mastered" />}
              title="Mastered"
              description="我已经掌握这个词。它将从 Desk 移出，进入 Mastered。"
              accent=""
              onClick={() => handle('mastered')}
            />
            <Option
              icon={<RotateCcw size={18} className="text-paper-review" />}
              title="Review Later"
              description="暂时还没掌握。按今天归档，进入 Review Archive 等待复习。"
              accent=""
              onClick={() => handle('review')}
            />
          </div>

          <Button variant="ghost" className="w-full" onClick={onClose} icon={<X size={15} />}>
            Cancel
          </Button>
        </div>
      )}
    </Modal>
  )
}
