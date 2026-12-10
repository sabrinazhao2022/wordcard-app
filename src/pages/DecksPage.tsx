import { useState } from 'react'
import { ArrowLeft, FolderOpen, FolderPlus, MoreHorizontal, Plus, Trash2 } from 'lucide-react'
import { CardWall } from '../components/cards/CardWall'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { Field, Input, Textarea } from '../components/ui/Field'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../components/ui/Toast'
import { useDatabase } from '../hooks/useDatabase'
import { useUI } from '../hooks/useUI'
import { formatArchiveDate } from '../lib/utils'
import {
  addWordToDeck,
  createDeck,
  deleteDeck,
  removeWordFromDeck,
  updateDeck,
} from '../services/deckService'
import { getCardNumberMap, getCardViews, getDecksWithCounts, getWordsForDeck } from '../services/selectors'
import type { Deck } from '../types'

export function DecksPage() {
  const db = useDatabase()
  const { search, openAddWord, openEditWord } = useUI()
  const { toast } = useToast()
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
  const [deckDialogOpen, setDeckDialogOpen] = useState(false)
  const [editingDeck, setEditingDeck] = useState<Deck | null>(null)
  const [deckName, setDeckName] = useState('')
  const [deckDescription, setDeckDescription] = useState('')
  const [deckError, setDeckError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Deck | null>(null)
  const [addWordsOpen, setAddWordsOpen] = useState(false)
  const [selectedWordIds, setSelectedWordIds] = useState<string[]>([])

  const decks = getDecksWithCounts(db)
  const numberMap = getCardNumberMap(db)
  const keyword = search.trim().toLowerCase()
  const visibleDecks = keyword ? decks.filter((deck) => deck.name.toLowerCase().includes(keyword)) : decks
  const selectedDeck = decks.find((deck) => deck.id === selectedDeckId) ?? null
  const deckWordIds = selectedDeck ? getWordsForDeck(db, selectedDeck.id) : []
  const deckCards = getCardViews(db).filter((card) => deckWordIds.includes(card.word_id))

  const openCreate = () => {
    setEditingDeck(null)
    setDeckName('')
    setDeckDescription('')
    setDeckError('')
    setDeckDialogOpen(true)
  }

  const openEdit = (deck: Deck) => {
    setEditingDeck(deck)
    setDeckName(deck.name)
    setDeckDescription(deck.description)
    setDeckError('')
    setDeckDialogOpen(true)
  }

  const saveDeck = () => {
    try {
      if (editingDeck) {
        updateDeck(editingDeck.id, deckName, deckDescription)
        toast('词汇集已更新', 'success')
      } else {
        createDeck(deckName, deckDescription)
        toast(`词汇集「${deckName.trim()}」已创建`, 'success')
      }
      setDeckDialogOpen(false)
    } catch (error) {
      setDeckError(error instanceof Error ? error.message : '保存失败')
    }
  }

  const handleDelete = () => {
    if (!deleteTarget) return
    try {
      deleteDeck(deleteTarget.id)
      if (selectedDeckId === deleteTarget.id) setSelectedDeckId(null)
      toast(`词汇集「${deleteTarget.name}」已删除，其中的单词已保留`, 'success')
      setDeleteTarget(null)
    } catch (error) {
      toast(error instanceof Error ? error.message : '删除失败', 'error')
    }
  }

  const openAddWords = () => {
    if (!selectedDeck) return
    setSelectedWordIds([...getWordsForDeck(db, selectedDeck.id)])
    setAddWordsOpen(true)
  }

  const saveDeckWords = () => {
    if (!selectedDeck) return
    try {
      const before = new Set(getWordsForDeck(db, selectedDeck.id))
      const after = new Set(selectedWordIds)
      before.forEach((wordId) => {
        if (!after.has(wordId)) removeWordFromDeck(selectedDeck.id, wordId)
      })
      after.forEach((wordId) => {
        if (!before.has(wordId)) addWordToDeck(selectedDeck.id, wordId)
      })
      toast('词汇集内容已更新', 'success')
      setAddWordsOpen(false)
    } catch (error) {
      toast(error instanceof Error ? error.message : '操作失败', 'error')
    }
  }

  if (selectedDeck) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setSelectedDeckId(null)}
          className="mb-5 inline-flex items-center gap-1.5 text-xs text-paper-muted transition-colors hover:text-paper-ink"
        >
          <ArrowLeft size={14} /> Back to Decks
        </button>

        <div className="mb-6 border-b border-paper-line pb-5">
          <div className="eyebrow">Deck</div>
          <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="section-title">{selectedDeck.name}</h1>
              <p className="mt-2 text-sm leading-relaxed text-paper-muted">
                {selectedDeck.wordCount} 个单词 · 创建于 {formatArchiveDate(selectedDeck.created_at.slice(0, 10))}
                {selectedDeck.description && ` · ${selectedDeck.description}`}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => openEdit(selectedDeck)}>
                重命名
              </Button>
              <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={openAddWords}>
                Add words
              </Button>
            </div>
          </div>
        </div>

        {deckCards.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={28} strokeWidth={1.3} />}
            title="This deck is empty"
            description="把词库中的单词加入这个词汇集。一个单词可以同时属于多个词汇集。"
            action={
              <Button variant="primary" onClick={openAddWords}>
                Add words
              </Button>
            }
          />
        ) : (
          <CardWall
            cards={deckCards}
            numberMap={numberMap}
            onEdit={openEditWord}
            showStatus
            renderFooter={(card) => (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  try {
                    removeWordFromDeck(selectedDeck.id, card.word_id)
                    toast(`已从词汇集移除「${card.word.word}」，单词本身已保留`, 'success')
                  } catch (error) {
                    toast(error instanceof Error ? error.message : '操作失败', 'error')
                  }
                }}
                className="rounded-sm border border-paper-line px-1.5 py-1 text-[10px] text-[#6B6456] transition-colors hover:border-paper-muted hover:bg-paper-ink/5"
              >
                Remove from deck
              </button>
            )}
          />
        )}

        <Modal
          open={addWordsOpen}
          onClose={() => setAddWordsOpen(false)}
          title="Add Words to Deck"
          subtitle={`「${selectedDeck.name}」— 勾选要加入的单词`}
          size="lg"
          footer={
            <>
              <Button variant="ghost" onClick={() => setAddWordsOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={saveDeckWords}>Save</Button>
            </>
          }
        >
          {db.words.length === 0 ? (
            <p className="text-sm text-paper-muted">词库还没有单词，请先 Add Word。</p>
          ) : (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {db.words.map((word) => {
                const checked = selectedWordIds.includes(word.id)
                return (
                  <label
                    key={word.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 transition-colors ${
                      checked ? 'border-paper-ink bg-[#F3EFE6]' : 'border-paper-line bg-white/40 hover:border-paper-muted'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedWordIds((prev) =>
                          checked ? prev.filter((id) => id !== word.id) : [...prev, word.id],
                        )
                      }
                      className="h-3.5 w-3.5 accent-[#29271F]"
                    />
                    <span className="font-word text-base text-paper-ink">{word.word}</span>
                    <span className="ml-auto truncate text-[11px] text-paper-muted">{word.definition_zh}</span>
                  </label>
                )
              })}
            </div>
          )}
        </Modal>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 border-b border-paper-line pb-5 sm:mb-8">
        <div className="eyebrow">Collections</div>
        <div className="mt-1.5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="section-title">My Decks</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper-muted">
              按主题整理你的词汇集。一个单词可以出现在多个 Deck 中，删除 Deck 不会删除单词。
            </p>
          </div>
          <Button variant="primary" size="sm" icon={<FolderPlus size={14} />} onClick={openCreate}>
            New Deck
          </Button>
        </div>
      </div>

      {visibleDecks.length === 0 ? (
        <EmptyState
          icon={<FolderOpen size={28} strokeWidth={1.3} />}
          title={keyword ? 'No matching decks' : 'No decks yet'}
          description={keyword ? '没有找到匹配的词汇集。' : '创建第一个词汇集，把单词按主题整理起来。'}
          action={!keyword ? <Button variant="primary" onClick={openCreate}>New Deck</Button> : undefined}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {visibleDecks.map((deck) => (
            <div
              key={deck.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedDeckId(deck.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') setSelectedDeckId(deck.id)
              }}
              className="paper-grain group relative cursor-pointer rounded-md border border-paper-line bg-paper-card p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-paper-muted hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between">
                <FolderOpen size={19} strokeWidth={1.4} className="text-paper-muted" />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      openEdit(deck)
                    }}
                    aria-label="编辑词汇集"
                    className="rounded p-1 text-paper-muted opacity-60 transition-opacity hover:bg-paper-ink/5 hover:text-paper-ink group-hover:opacity-100"
                  >
                    <MoreHorizontal size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation()
                      setDeleteTarget(deck)
                    }}
                    aria-label="删除词汇集"
                    className="rounded p-1 text-paper-muted opacity-60 transition-opacity hover:bg-[#8B4A44]/10 hover:text-[#8B4A44] group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="mt-4 font-serif text-lg font-semibold text-paper-ink">{deck.name}</h3>
              <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-paper-muted">
                {deck.description || 'No description'}
              </p>
              <div className="mt-4 flex items-end justify-between border-t border-paper-line pt-3">
                <span className="font-word text-2xl leading-none text-paper-ink">{deck.wordCount}</span>
                <span className="text-[11px] text-paper-muted">words · open deck →</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!keyword && (
        <button
          type="button"
          onClick={openAddWord}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-paper-line py-4 text-xs text-paper-muted transition-colors hover:border-paper-muted hover:text-paper-ink"
        >
          <Plus size={15} /> 添加新单词后，可在词汇集中勾选归类
        </button>
      )}

      <Modal
        open={deckDialogOpen}
        onClose={() => setDeckDialogOpen(false)}
        title={editingDeck ? 'Rename Deck' : 'New Deck'}
        subtitle={editingDeck ? '修改名称或描述' : '建立一个新的词汇集'}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeckDialogOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={saveDeck}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Name" htmlFor="deck-name">
            <Input
              id="deck-name"
              value={deckName}
              onChange={(event) => setDeckName(event.target.value)}
              placeholder="e.g. Thesis Vocabulary"
              autoFocus
            />
          </Field>
          <Field label="Description" htmlFor="deck-desc">
            <Textarea
              id="deck-desc"
              value={deckDescription}
              onChange={(event) => setDeckDescription(event.target.value)}
              placeholder="可选描述"
              rows={2}
            />
          </Field>
          {deckError && <p className="text-xs text-[#8B4A44]">{deckError}</p>}
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Deck"
        description={`确定删除「${deleteTarget?.name ?? ''}」吗？其中的单词会保留在词库中，不会一同删除。`}
        confirmLabel="Delete Deck"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
