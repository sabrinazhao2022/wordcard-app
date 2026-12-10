import { useMemo, useState } from 'react'
import { Layers3, Plus, Search } from 'lucide-react'
import { useDatabase } from '../../hooks/useDatabase'
import { isOnDesk } from '../../services/deskLayoutService'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'

interface CnSearchDialogProps {
  open: boolean
  onClose: () => void
  onPick: (wordId: string) => void
}

export function CnSearchDialog({ open, onClose, onPick }: CnSearchDialogProps) {
  const db = useDatabase()
  const [query, setQuery] = useState('')
  const keyword = query.trim().toLowerCase()

  // 中文释义优先匹配，同时兼容英文单词搜索；无关键词时展示最近的一批词
  const results = useMemo(() => {
    const pool = [...db.words].sort((a, b) => b.created_at.localeCompare(a.created_at))
    if (!keyword) return pool.slice(0, 10)
    return pool
      .filter(
        (word) =>
          word.definition_zh.toLowerCase().includes(keyword) ||
          word.definition_en.toLowerCase().includes(keyword) ||
          word.word.toLowerCase().includes(keyword),
      )
      .slice(0, 30)
  }, [db.words, keyword])

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="中文找词，放到桌面"
      subtitle="输入中文意思，找到对应的英语单词卡片，一键放到现实桌面上"
      size="lg"
    >
      <div className="relative">
        <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-muted" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="例如：短暂的、减轻、范式…"
          className="field h-11 pl-10 pr-9 text-base"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-paper-muted hover:text-paper-ink"
            aria-label="清除"
          >
            ×
          </button>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {results.map((word) => {
          const onDesk = isOnDesk(word.id)
          return (
            <div
              key={word.id}
              className="flex items-center gap-3 rounded-md border border-paper-line bg-white/55 px-3.5 py-3 transition-colors hover:border-paper-review hover:bg-white"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="font-word text-[22px] font-semibold leading-tight text-paper-ink">{word.word}</span>
                  {word.part_of_speech && <span className="text-[11px] italic text-paper-muted">{word.part_of_speech}</span>}
                  {word.phonetic && <span className="font-word text-[11px] text-paper-muted">{word.phonetic}</span>}
                </div>
                <p className="mt-1 font-serif text-[13px] font-semibold text-[#111]">
                  {word.definition_zh || '（暂无中文释义）'}
                </p>
              </div>
              <Button
                size="sm"
                variant={onDesk ? 'secondary' : 'primary'}
                icon={onDesk ? <Layers3 size={14} /> : <Plus size={14} />}
                onClick={() => onPick(word.id)}
              >
                {onDesk ? '已在桌面' : '放到桌面'}
              </Button>
            </div>
          )
        })}

        {results.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <Search size={28} strokeWidth={1.2} className="text-paper-muted" />
            <p className="text-sm text-paper-muted">没有找到相关单词，换个中文说法试试。</p>
          </div>
        )}
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-paper-muted">
        提示：搜索范围是整个词库（包括 Review 和 Mastered 中的单词），加入桌面不会改变它的学习状态。
      </p>
    </Modal>
  )
}
