import { useState } from 'react'
import { Hand, Layers3 } from 'lucide-react'
import { CardWall } from '../components/cards/CardWall'
import { RealityDesk } from '../components/cards/RealityDesk'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { useDatabase } from '../hooks/useDatabase'
import { useUI } from '../hooks/useUI'
import { getCardNumberMap, getCardsByStatus } from '../services/selectors'

export function DeskPage() {
  const [mode, setMode] = useState<'wall' | 'reality'>('wall')
  const db = useDatabase()
  const { search, openAddWord, openRemove, openEditWord } = useUI()
  const allCards = getCardsByStatus(db, 'active')
  const numberMap = getCardNumberMap(db)
  const keyword = search.trim().toLowerCase()
  const cards = keyword
    ? allCards.filter((card) =>
        [card.word.word, card.word.phonetic, card.word.definition_zh, card.word.definition_en]
          .join(' ')
          .toLowerCase()
          .includes(keyword),
      )
    : allCards

  if (mode === 'reality') return <RealityDesk onExit={() => setMode('wall')} />

  return (
    <div>
      <div className="mb-6 border-b border-paper-line pb-5 sm:mb-8">
        <div className="eyebrow">Workspace</div>
        <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="section-title">My Desk</h1>
            <p className="mt-2 text-sm leading-relaxed text-paper-muted">
              {allCards.length} active {allCards.length === 1 ? 'word' : 'words'} waiting for you.
              <span className="hidden sm:inline"> 翻开卡片，读过释义，再决定它留在哪里。</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="font-word text-sm italic text-paper-muted">
              {keyword ? `${cards.length} result${cards.length === 1 ? '' : 's'}` : `${allCards.length} / ${db.words.length} cards`}
            </div>
            <button
              type="button"
              onClick={() => setMode('reality')}
              title="用鼠标拖动卡片自由排布，整理成一叠后可以像扑克一样抽牌"
              className="flex h-9 items-center gap-1.5 rounded-md border border-[#7C8F6E] bg-paper-mastered/15 px-3 text-xs font-semibold text-[#4E6443] transition-colors hover:bg-paper-mastered/25"
            >
              <Hand size={15} strokeWidth={1.8} />
              现实模式
            </button>
          </div>
        </div>
      </div>

      {cards.length === 0 && !keyword ? (
        <EmptyState
          icon={<Layers3 size={28} strokeWidth={1.3} />}
          title="Your desk is clear."
          description="所有卡片都已分类。添加新单词，或从 Review / Mastered 中重新激活卡片。"
          action={
            <Button variant="primary" onClick={openAddWord}>
              Add your first word
            </Button>
          }
        />
      ) : (
        <CardWall
          cards={cards}
          numberMap={numberMap}
          onRemove={openRemove}
          onEdit={openEditWord}
          onAdd={keyword ? undefined : openAddWord}
          emptyState={
            <EmptyState
              title="No matching words"
              description={`没有找到与 “${search}” 匹配的卡片，试试其他关键词。`}
            />
          }
        />
      )}
    </div>
  )
}
