import { useState, type MouseEvent } from 'react'
import { Shuffle, Sparkles } from 'lucide-react'
import { CardWall } from '../components/cards/CardWall'
import { WordCard } from '../components/cards/WordCard'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/Toast'
import { useDatabase } from '../hooks/useDatabase'
import { useUI } from '../hooks/useUI'
import { formatShortDate } from '../lib/utils'
import { reactivateCard } from '../services/cardService'
import { getCardNumberMap, getCardsByStatus } from '../services/selectors'
import type { CardView } from '../types'

export function MasteredPage() {
  const db = useDatabase()
  const { search, openEditWord } = useUI()
  const { toast } = useToast()
  const [spotlight, setSpotlight] = useState<CardView | null>(null)
  const allCards = getCardsByStatus(db, 'mastered')
  const numberMap = getCardNumberMap(db)
  const keyword = search.trim().toLowerCase()
  const cards = keyword
    ? allCards.filter((card) =>
        `${card.word.word} ${card.word.definition_zh} ${card.word.definition_en}`
          .toLowerCase()
          .includes(keyword),
      )
    : allCards

  const handleReactivate = (event: MouseEvent, card: CardView) => {
    event.stopPropagation()
    try {
      reactivateCard(card.id)
      toast(`「${card.word.word}」已重新加入 Active`, 'success')
    } catch (error) {
      toast(error instanceof Error ? error.message : '操作失败', 'error')
    }
  }

  const renderFooter = (card: CardView) => (
    <button
      type="button"
      onClick={(event) => handleReactivate(event, card)}
      className="rounded-sm border border-paper-line px-1.5 py-1 text-[10px] text-[#4B6C80] transition-colors hover:border-paper-muted hover:bg-paper-ink/5"
    >
      Reactivate
    </button>
  )

  return (
    <div>
      <div className="mb-6 border-b border-paper-line pb-5 sm:mb-8">
        <div className="eyebrow">Collection</div>
        <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="section-title">Mastered</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper-muted">
              {allCards.length} 个已经掌握的单词。它们仍可随时重新激活，回到 Desk。
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<Shuffle size={14} />}
            disabled={cards.length === 0}
            onClick={() => setSpotlight(cards[Math.floor(Math.random() * cards.length)])}
          >
            Random check
          </Button>
        </div>
      </div>

      {cards.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={28} strokeWidth={1.3} />}
          title={keyword ? 'No matching words' : 'Nothing mastered yet'}
          description={
            keyword
              ? '没有找到匹配的已掌握单词。'
              : '在 Desk 上翻开卡片，选择 “Mastered”，它就会出现在这里。'
          }
        />
      ) : (
        <CardWall
          cards={cards}
          numberMap={numberMap}
          onEdit={openEditWord}
          showStatus
          renderFooter={renderFooter}
          emptyState={<EmptyState title="No matching words" description="试试其他关键词。" />}
        />
      )}

      {!keyword && allCards.length > 0 && (
        <div className="mt-9 border-t border-paper-line pt-5">
          <div className="eyebrow mb-3">Recently Mastered</div>
          <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2 xl:grid-cols-3">
            {[...allCards]
              .filter((card) => card.mastered_at)
              .sort((a, b) => (b.mastered_at ?? '').localeCompare(a.mastered_at ?? ''))
              .slice(0, 6)
              .map((card) => (
                <div key={card.id} className="flex items-baseline justify-between gap-3 border-b border-paper-line/60 py-1.5 text-xs">
                  <span className="font-word text-sm text-paper-ink">{card.word.word}</span>
                  <span className="shrink-0 text-paper-muted">
                    {formatShortDate(card.mastered_at!.slice(0, 10))}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      <Modal
        open={!!spotlight}
        onClose={() => setSpotlight(null)}
        title="Random Check"
        subtitle="点击卡片翻转，检验你是否真的记住了它。"
        size="sm"
      >
        {spotlight && (
          <div className="flex justify-center py-2">
            <WordCard card={spotlight} number={numberMap.get(spotlight.word_id) ?? 1} />
          </div>
        )}
      </Modal>
    </div>
  )
}
