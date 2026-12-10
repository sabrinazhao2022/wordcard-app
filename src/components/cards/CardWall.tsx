import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import type { CardView, Word } from '../../types'
import { WordCard } from './WordCard'

interface CardWallProps {
  cards: CardView[]
  numberMap: Map<string, number>
  onRemove?: (card: CardView) => void
  onEdit?: (word: Word) => void
  showStatus?: boolean
  renderFooter?: (card: CardView) => ReactNode
  onAdd?: () => void
  emptyState?: ReactNode
}

function hashOf(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) | 0
  return Math.abs(hash)
}

export function CardWall({
  cards,
  numberMap,
  onRemove,
  onEdit,
  showStatus = false,
  renderFooter,
  onAdd,
  emptyState,
}: CardWallProps) {
  if (cards.length === 0 && !onAdd) return <>{emptyState}</>

  return (
    <div className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-5 sm:flex sm:flex-wrap sm:items-start sm:justify-start sm:gap-x-6 sm:gap-y-7">
      <AnimatePresence mode="popLayout">
        {cards.map((card) => {
          const hash = hashOf(card.id)
          const tilt = ((hash % 5) - 2) * 0.9
          const shift = (hash % 3) * 5
          return (
            <motion.div
              key={card.id}
              layout
              initial={{ opacity: 0, scale: 0.9, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.86, y: -18 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div style={{ transform: `translateY(${shift}px) rotate(${tilt}deg)` }}>
                <WordCard
                  card={card}
                  number={numberMap.get(card.word_id) ?? 0}
                  onRemove={onRemove}
                  onEdit={onEdit}
                  showStatus={showStatus}
                  footerActions={renderFooter ? renderFooter(card) : undefined}
                />
              </div>
            </motion.div>
          )
        })}
      </AnimatePresence>

      {onAdd && (
        <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <button
            type="button"
            onClick={onAdd}
            className="flex aspect-[2/3] w-[148px] flex-col items-center justify-center gap-2 rounded-[3px] border border-dashed border-paper-line bg-[#FAF7EF]/40 text-paper-muted transition-all duration-200 hover:border-paper-muted hover:bg-[#FAF7EF] hover:text-paper-ink sm:w-[164px] lg:w-[180px]"
          >
            <Plus size={22} strokeWidth={1.4} />
            <span className="font-word text-[13px] italic">Add a word</span>
          </button>
        </motion.div>
      )}
    </div>
  )
}
