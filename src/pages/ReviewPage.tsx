import { useState, type MouseEvent } from 'react'
import { ArrowLeft, CalendarDays, ChevronRight, RotateCcw } from 'lucide-react'
import { CardWall } from '../components/cards/CardWall'
import { EmptyState } from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { useDatabase } from '../hooks/useDatabase'
import { useUI } from '../hooks/useUI'
import { formatArchiveDate } from '../lib/utils'
import { moveToMastered, reactivateCard, recordReview } from '../services/cardService'
import { getArchiveGroups, getCardNumberMap, getDueCards } from '../services/selectors'
import { daysUntilDue, stageLabel } from '../services/srsService'
import { formatShortDate } from '../lib/utils'
import type { CardView, ReviewArchive } from '../types'

function actionButton(label: string, onClick: (event: MouseEvent) => void, tone = '') {
  return (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className={`rounded-sm border border-paper-line px-1.5 py-0.5 text-[9px] leading-tight transition-colors hover:border-paper-muted hover:bg-paper-ink/5 ${tone}`}
    >
      {label}
    </button>
  )
}

export function ReviewPage() {
  const db = useDatabase()
  const { search, openEditWord } = useUI()
  const { toast } = useToast()
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const groups = getArchiveGroups(db)
  const numberMap = getCardNumberMap(db)
  const keyword = search.trim().toLowerCase()
  const activeGroup = groups.find((group) => group.date === selectedDate)

  const run = (fn: () => void, message: string) => {
    try {
      fn()
      toast(message, 'success')
    } catch (error) {
      toast(error instanceof Error ? error.message : '操作失败', 'error')
    }
  }

  if (activeGroup) {
    const visibleCards = keyword
      ? activeGroup.cards.filter((card) =>
          `${card.word.word} ${card.word.definition_zh}`.toLowerCase().includes(keyword),
        )
      : activeGroup.cards

    const renderFooter = (card: CardView) => {
      const stop = (fn: () => void) => (event: MouseEvent) => {
        event.stopPropagation()
        fn()
      }
      const dueIn = daysUntilDue(card)
      return (
        <div className="flex flex-col items-end gap-1">
          {card.status === 'review' && (card.srs_stage !== undefined || card.next_review_at) && (
            <div className="flex items-center gap-1.5 text-[9px] leading-tight text-paper-muted">
              <span title="间隔重复阶段">Stage {stageLabel(card.srs_stage ?? 0)}</span>
              <span className="text-paper-line">·</span>
              <span title="下次应复习日期（与归档日期无关）">
                {dueIn === null
                  ? '下次复习 —'
                  : dueIn <= 0
                    ? '今日到期'
                    : `下次 ${formatShortDate(card.next_review_at!)}`}
              </span>
            </div>
          )}
          {card.status === 'review' && (
            <div className="flex gap-1">
              {actionButton(
                'Got it',
                stop(() => run(() => recordReview(card.id, 'remembered'), '已记录一次复习：记住了')),
              )}
              {actionButton(
                'Again',
                stop(() => run(() => recordReview(card.id, 'forgotten'), '已记录一次复习：仍需巩固')),
              )}
            </div>
          )}
          <div className="flex gap-1">
            {card.status !== 'mastered' &&
              actionButton(
                'Mastered',
                stop(() => run(() => moveToMastered(card.id), `「${card.word.word}」已移入 Mastered`)),
                'text-[#5C7350]',
              )}
            {card.status !== 'active' &&
              actionButton(
                'Reactivate',
                stop(() => run(() => reactivateCard(card.id), `「${card.word.word}」已重新激活`)),
                'text-[#4B6C80]',
              )}
          </div>
          {card.status === 'mastered' && <span className="text-[9px] text-paper-mastered">Mastered</span>}
          {card.status === 'active' && <span className="text-[9px] text-paper-muted">Active</span>}
        </div>
      )
    }

    return (
      <div>
        <button
          type="button"
          onClick={() => setSelectedDate(null)}
          className="mb-5 inline-flex items-center gap-1.5 text-xs text-paper-muted transition-colors hover:text-paper-ink"
        >
          <ArrowLeft size={14} /> Back to Archive
        </button>

        <div className="mb-6 border-b border-paper-line pb-5">
          <div className="eyebrow">Review Session</div>
          <h1 className="section-title mt-1.5">{formatArchiveDate(activeGroup.date)}</h1>
          <p className="mt-2 text-sm text-paper-muted">
            {activeGroup.cards.length} {activeGroup.cards.length === 1 ? 'word' : 'words'} archived on this day.
            历史归档永久保留，不会因重新分类而丢失。
          </p>
        </div>

        <CardWall
          cards={visibleCards}
          numberMap={numberMap}
          onEdit={openEditWord}
          showStatus
          renderFooter={renderFooter}
          emptyState={<EmptyState title="No matching words" description="当前筛选条件下没有卡片。" />}
        />

        <div className="mt-10 border-t border-paper-line pt-5">
          <div className="eyebrow mb-3">Archive Cycles</div>
          <div className="space-y-2">
            {activeGroup.archives.map((archive: ReviewArchive) => {
              const card = activeGroup.cards.find((c) => c.id === archive.user_card_id)
              return (
                <div key={archive.id} className="flex items-center justify-between text-xs text-[#6B6456]">
                  <span>{card ? card.word.word : '—'}</span>
                  <span className="text-paper-muted">
                    {new Date(archive.archived_at).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {' · '}
                    {archive.status === 'open' ? 'In progress' : 'Completed'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const filteredGroups = keyword
    ? groups
        .map((group) => ({
          ...group,
          cards: group.cards.filter((card) =>
            `${card.word.word} ${card.word.definition_zh}`.toLowerCase().includes(keyword),
          ),
        }))
        .filter((group) => group.cards.length > 0)
    : groups

  const pendingCount = db.user_cards.filter((card) => card.status === 'review').length
  const dueCount = getDueCards(db).length

  return (
    <div>
      <div className="mb-6 border-b border-paper-line pb-5 sm:mb-8">
        <div className="eyebrow">Archive</div>
        <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="section-title">Review Archive</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper-muted">
              按首次移入 Review 的日期归档。{pendingCount} 张卡片等待复习，其中
              <span className="font-medium text-[#4B6C80]"> {dueCount} 张今日到期</span>
              （依间隔重复计划）。历史周期永久保留。
            </p>
          </div>
          <div className="font-word text-sm italic text-paper-muted">{groups.length} archives</div>
        </div>
      </div>

      {filteredGroups.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={28} strokeWidth={1.3} />}
          title={keyword ? 'No matching archives' : 'No review archives yet'}
          description={
            keyword
              ? '没有找到匹配的归档卡片。'
              : '当你在 Desk 上选择 “Review Later”，卡片就会按当天日期归档到这里。'
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filteredGroups.map((group) => {
            const openCount = group.archives.filter((archive) => archive.status === 'open').length
            return (
              <button
                key={group.date}
                type="button"
                onClick={() => setSelectedDate(group.date)}
                className="group paper-grain relative overflow-hidden rounded-md border border-paper-line bg-paper-card px-5 py-5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-paper-muted hover:shadow-card-hover"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-word text-[11px] uppercase tracking-[0.16em] text-paper-muted">
                      {group.date}
                    </div>
                    <div className="mt-1.5 font-serif text-lg font-semibold text-paper-ink">
                      {formatArchiveDate(group.date)}
                    </div>
                  </div>
                  <ChevronRight size={17} className="mt-1 text-paper-muted transition-transform group-hover:translate-x-0.5" />
                </div>
                <div className="mt-5 flex items-end justify-between">
                  <div className="font-word text-3xl leading-none text-paper-ink">{group.cards.length}</div>
                  <div className="text-right text-[11px] text-paper-muted">
                    <div>{group.cards.length === 1 ? 'word' : 'words'}</div>
                    {openCount > 0 && <div className="mt-0.5 text-[#4B6C80]">{openCount} in progress</div>}
                  </div>
                </div>
                <div className="mt-4 flex -space-x-2 border-t border-paper-line pt-3">
                  {group.cards.slice(0, 4).map((card) => (
                    <span
                      key={card.id}
                      title={card.word.word}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-paper-line bg-[#F3EFE6] font-word text-[10px] text-[#6B6456]"
                    >
                      {card.word.word.slice(0, 2).toUpperCase()}
                    </span>
                  ))}
                  {group.cards.length > 4 && (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-paper-line bg-[#F3EFE6] text-[9px] text-paper-muted">
                      +{group.cards.length - 4}
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {!keyword && pendingCount > 0 && (
        <div className="mt-8 rounded-md border border-paper-line bg-[#FAF7EF]/60 px-5 py-4 text-xs leading-relaxed text-paper-muted">
          <RotateCcw size={14} className="mr-2 inline-block align-[-2px]" />
          每个日期代表卡片首次进入 Review 的时间。重新激活后再次进入 Review 会生成新的归档，不覆盖旧记录。
        </div>
      )}
    </div>
  )
}
