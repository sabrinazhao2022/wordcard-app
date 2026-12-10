import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Hand, Layers3, LayoutGrid, LogOut, MousePointer2, Search } from 'lucide-react'
import { useDatabase } from '../../hooks/useDatabase'
import {
  addWordToDesk,
  DESK_CARD_H,
  DESK_CARD_W,
  drawFromStack,
  ensureDeskLayout,
  getDeskCards,
  moveDeskItem,
  removeFromDesk,
  spreadDesk,
  tidyDesk,
} from '../../services/deskLayoutService'
import { CnSearchDialog } from '../dialogs/CnSearchDialog'
import { useToast } from '../ui/Toast'
import { RealityCard } from './RealityCard'

interface ToolButtonProps {
  icon: ReactNode
  label: string
  onClick: () => void
  primary?: boolean
}

function ToolButton({ icon, label, onClick, primary = false }: ToolButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={`flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium shadow-sm transition-all duration-150 sm:px-3 ${
        primary
          ? 'border-[#7C8F6E] bg-paper-mastered/20 text-[#4E6443] hover:bg-paper-mastered/30'
          : 'border-paper-line bg-paper-card/95 text-[#6B6456] hover:border-paper-muted hover:bg-white hover:text-paper-ink'
      }`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

export function RealityDesk({ onExit }: { onExit: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 960, height: 960 })
  const [searchOpen, setSearchOpen] = useState(false)
  const db = useDatabase()
  const { toast } = useToast()

  // 监听画布尺寸，让卡片坐标始终基于真实桌面
  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const update = () => setSize({ width: element.clientWidth, height: element.clientHeight })
    update()
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update)
      observer.observe(element)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    if (size.width > 100 && size.height > 100) ensureDeskLayout(size.width, size.height)
  }, [size.width, size.height])

  const views = useMemo(() => getDeskCards(db), [db])
  const stacked = views.filter((view) => view.item.inStack)
  const scattered = views.filter((view) => !view.item.inStack)

  // 桌面高度随卡片行数增长，避免多排卡片挤在一起重叠
  const cols = Math.max(1, Math.floor((size.width - 20) / (DESK_CARD_W + 18)))
  const rows = Math.max(1, Math.ceil(views.length / cols))
  const deskHeight = Math.max(640, rows * (DESK_CARD_H + 22) + 40)

  const stackX = Math.max(12, Math.min(size.width / 2 - DESK_CARD_W / 2, size.width - DESK_CARD_W - 12))
  const stackY = 34
  const stackCenter = (stacked.length - 1) / 2

  const handleTidy = () => {
    if (views.length === 0) {
      toast('桌面还没有卡片，先用「中文找词」添加一张吧', 'info')
      return
    }
    tidyDesk()
    toast(`已把 ${views.length} 张卡片整理成一叠`, 'success')
  }

  const handleSpread = () => {
    if (views.length === 0) {
      toast('桌面还没有卡片', 'info')
      return
    }
    spreadDesk(size.width, size.height)
    toast('已把卡片摊开在桌面上', 'success')
  }

  const handleDraw = () => {
    const wordId = drawFromStack(size.width, size.height)
    const word = db.words.find((item) => item.id === wordId)
    if (word) toast(`抽出一张：${word.word}`, 'success')
    else toast('牌堆是空的，先点「一键整理」把卡片收起来', 'info')
  }

  const handlePick = (wordId: string) => {
    const result = addWordToDesk(wordId, size.width, size.height)
    setSearchOpen(false)
    toast(result === 'added' ? '已把这张卡片放到桌面' : '卡片已移到桌面中央', 'success')
  }

  const handleRemove = (wordId: string, word: string) => {
    removeFromDesk(wordId)
    toast(`已从桌面收起 ${word}，可在「中文找词」中重新加入`, 'info')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-paper-line pb-4">
        <div>
          <div className="eyebrow">Reality Mode</div>
          <h1 className="section-title mt-1.5">现实桌面</h1>
          <p className="mt-1.5 text-sm text-paper-muted">
            拖动画卡随意摆放，像真的桌面一样。整理成一叠后，可以像扑克一样逐张抽取。
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-paper-muted">
          <span className="rounded border border-paper-line bg-paper-card px-2 py-1">{views.length} 张卡片</span>
          <span className="rounded border border-paper-line bg-paper-card px-2 py-1">牌堆 {stacked.length} 张</span>
        </div>
      </div>

      <div
        ref={containerRef}
        style={{ height: deskHeight }}
        className="reality-surface relative isolate w-full overflow-hidden rounded-lg border border-[#D8CDBD]"
      >
        {/* 左上角：状态与操作提示 */}
        <div className="pointer-events-none absolute left-3 top-3 z-[500] flex items-center gap-1.5 rounded-md border border-paper-line/70 bg-paper-card/85 px-2.5 py-1.5 text-[11px] text-paper-muted backdrop-blur-sm">
          <MousePointer2 size={12} />
          <span className="hidden sm:inline">拖动排布 · 点击翻面 · 整理后抽牌</span>
          <span className="sm:hidden">拖动 · 点击翻面</span>
        </div>

        {/* 右上角：工具栏 */}
        <div className="absolute right-3 top-3 z-[500] flex flex-wrap items-center justify-end gap-1.5">
          <ToolButton icon={<Layers3 size={15} />} label="一键整理" onClick={handleTidy} />
          <ToolButton icon={<LayoutGrid size={15} />} label="摊开" onClick={handleSpread} />
          <ToolButton icon={<Hand size={15} />} label="抽一张" onClick={handleDraw} />
          <ToolButton icon={<Search size={15} />} label="中文找词" onClick={() => setSearchOpen(true)} primary />
          <button
            type="button"
            onClick={onExit}
            title="退出现实模式"
            className="flex h-9 items-center gap-1.5 rounded-md border border-paper-line bg-paper-card/95 px-2.5 text-xs font-medium text-[#6B6456] shadow-sm hover:bg-white sm:px-3"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">退出</span>
          </button>
        </div>

        {/* 空桌面提示 */}
        {views.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-center">
            <Layers3 size={40} strokeWidth={1} className="text-paper-muted/70" />
            <p className="font-serif text-lg text-paper-ink">桌面空空的</p>
            <p className="max-w-xs text-sm text-paper-muted">
              点右上角「中文找词」，搜索中文释义，把英语单词卡片放到桌面上。
            </p>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="pointer-events-auto mt-1 inline-flex h-9 items-center gap-1.5 rounded-md border border-[#7C8F6E] bg-paper-mastered/20 px-3 text-xs font-medium text-[#4E6443] hover:bg-paper-mastered/30"
            >
              <Search size={14} /> 中文找词
            </button>
          </div>
        )}

        {/* 牌堆中的卡片：扇形错落叠放 */}
        {stacked.map((view) => {
          const order = view.item.stackOrder
          const offset = order - stackCenter
          return (
            <RealityCard
              key={view.word.id}
              view={view}
              x={stackX + offset * 1.6}
              y={stackY + Math.abs(offset) * 2}
              rotation={offset * 2.4}
              zIndex={10 + order}
              inStack
              isStackTop={order === stacked.length - 1}
              containerRef={containerRef}
              onMove={moveDeskItem}
              onDraw={handleDraw}
              onRemove={() => handleRemove(view.word.id, view.word.word)}
            />
          )
        })}

        {/* 摊开的卡片：自由摆放 */}
        {scattered.map((view, index) => (
          <RealityCard
            key={view.word.id}
            view={view}
            x={view.item.x}
            y={view.item.y}
            rotation={view.item.rotation}
            zIndex={100 + index}
            inStack={false}
            isStackTop={false}
            containerRef={containerRef}
            onMove={moveDeskItem}
            onDraw={handleDraw}
            onRemove={() => handleRemove(view.word.id, view.word.word)}
          />
        ))}
      </div>

      <CnSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onPick={handlePick} />
    </motion.div>
  )
}
