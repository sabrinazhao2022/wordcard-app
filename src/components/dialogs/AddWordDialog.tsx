import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'
import { Field, Input, Select, Textarea } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { useToast } from '../ui/Toast'
import { useDatabase } from '../../hooks/useDatabase'
import { splitList } from '../../lib/utils'
import { addWord, updateWord, type WordInput } from '../../services/wordService'
import type { Word } from '../../types'

interface AddWordDialogProps {
  open: boolean
  onClose: () => void
  editingWord: Word | null
}

const emptyForm: WordInput = {
  word: '',
  phonetic: '',
  part_of_speech: '',
  definition_zh: '',
  definition_en: '',
  collocations: [],
  examples: [],
  deckIds: [],
}

export function AddWordDialog({ open, onClose, editingWord }: AddWordDialogProps) {
  const db = useDatabase()
  const { toast } = useToast()
  const [form, setForm] = useState<WordInput>(emptyForm)
  const [collocationsText, setCollocationsText] = useState('')
  const [exampleEnText, setExampleEnText] = useState('')
  const [exampleZhText, setExampleZhText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(
      editingWord
        ? {
            word: editingWord.word,
            phonetic: editingWord.phonetic,
            part_of_speech: editingWord.part_of_speech,
            definition_zh: editingWord.definition_zh,
            definition_en: editingWord.definition_en,
            collocations: editingWord.collocations,
            examples: editingWord.examples,
            deckIds: db.deck_words.filter((dw) => dw.word_id === editingWord.id).map((dw) => dw.deck_id),
          }
        : emptyForm,
    )
    setCollocationsText(editingWord?.collocations.join('; ') ?? '')
    setExampleEnText(editingWord?.examples.map((e) => e.en).join('\n') ?? '')
    setExampleZhText(editingWord?.examples.map((e) => e.zh).join('\n') ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingWord])

  const update = <K extends keyof WordInput>(key: K, value: WordInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const toggleDeck = (deckId: string) => {
    setForm((prev) => ({
      ...prev,
      deckIds: prev.deckIds.includes(deckId)
        ? prev.deckIds.filter((id) => id !== deckId)
        : [...prev.deckIds, deckId],
    }))
  }

  const handleSubmit = () => {
    if (!form.word.trim()) {
      setError('请输入英文单词')
      return
    }
    const enLines = exampleEnText.split('\n').map((line) => line.trim()).filter(Boolean)
    const zhLines = exampleZhText.split('\n').map((line) => line.trim())
    const payload: WordInput = {
      ...form,
      collocations: splitList(collocationsText),
      examples: enLines.map((en, index) => ({ en, zh: zhLines[index] ?? '' })),
    }
    try {
      if (editingWord) {
        updateWord(editingWord.id, payload)
        toast('卡片已更新', 'success')
      } else {
        addWord(payload)
        toast(`「${payload.word}」已加入 Desk`, 'success')
      }
      onClose()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '保存失败，请重试')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingWord ? 'Edit Word' : 'Add Word'}
      subtitle={editingWord ? '修改单词资料，学习记录会保留。' : '只需输入单词即可保存，其余字段可稍后补全。'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit}>
            {editingWord ? 'Save Changes' : 'Add to Desk'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Word" htmlFor="word" hint="必填">
            <Input
              id="word"
              value={form.word}
              onChange={(event) => update('word', event.target.value)}
              placeholder="e.g. ephemeral"
              autoFocus
            />
          </Field>
          <Field label="Phonetic" htmlFor="phonetic">
            <Input
              id="phonetic"
              value={form.phonetic}
              onChange={(event) => update('phonetic', event.target.value)}
              placeholder="/ɪˈfemərəl/"
            />
          </Field>
        </div>

        <Field label="Part of Speech" htmlFor="pos">
          <Select
            id="pos"
            value={form.part_of_speech}
            onChange={(event) => update('part_of_speech', event.target.value)}
          >
            <option value="">—</option>
            {['n.', 'v.', 'adj.', 'adv.', 'prep.', 'conj.', 'phr.', 'abbr.'].map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Chinese Definition" htmlFor="def-zh">
            <Textarea
              id="def-zh"
              value={form.definition_zh}
              onChange={(event) => update('definition_zh', event.target.value)}
              placeholder="短暂的；转瞬即逝的"
              rows={3}
            />
          </Field>
          <Field label="English Definition" htmlFor="def-en">
            <Textarea
              id="def-en"
              value={form.definition_en}
              onChange={(event) => update('definition_en', event.target.value)}
              placeholder="Lasting for a very short time."
              rows={3}
            />
          </Field>
        </div>

        <Field label="Collocations" htmlFor="collocations" hint="用 ; 分隔">
          <Input
            id="collocations"
            value={collocationsText}
            onChange={(event) => setCollocationsText(event.target.value)}
            placeholder="ephemeral nature; ephemeral trend"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Example Sentences" htmlFor="example-en" hint="每行一句">
            <Textarea
              id="example-en"
              value={exampleEnText}
              onChange={(event) => setExampleEnText(event.target.value)}
              placeholder={'Fame in the digital age is often ephemeral.'}
              rows={3}
            />
          </Field>
          <Field label="Translations" htmlFor="example-zh" hint="与例句逐行对应">
            <Textarea
              id="example-zh"
              value={exampleZhText}
              onChange={(event) => setExampleZhText(event.target.value)}
              placeholder="数字时代的名声往往转瞬即逝。"
              rows={3}
            />
          </Field>
        </div>

        <div>
          <div className="field-label">Decks</div>
          <div className="flex flex-wrap gap-1.5">
            {db.decks.length === 0 && <p className="text-xs text-paper-muted">还没有词汇集，可在 My Decks 中创建。</p>}
            {db.decks.map((deck) => {
              const selected = form.deckIds.includes(deck.id)
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => toggleDeck(deck.id)}
                  className={`rounded-sm border px-2.5 py-1 text-xs transition-colors ${
                    selected
                      ? 'border-paper-ink bg-paper-ink text-paper-card'
                      : 'border-paper-line bg-white/40 text-[#6B6456] hover:border-paper-muted hover:text-paper-ink'
                  }`}
                >
                  {deck.name}
                </button>
              )
            })}
          </div>
        </div>

        {error && (
          <p className="rounded-md border border-[#C79A94]/50 bg-[#8B4A44]/5 px-3 py-2 text-xs text-[#8B4A44]">
            {error}
          </p>
        )}
      </div>
    </Modal>
  )
}
