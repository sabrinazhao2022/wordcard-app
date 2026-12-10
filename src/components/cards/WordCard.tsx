import { useState, type MouseEvent, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Pencil, Volume2 } from 'lucide-react'
import { useDatabase } from '../../hooks/useDatabase'
import { cardNumber } from '../../lib/utils'
import type { CardView, Word } from '../../types'

interface WordCardProps {
  card: CardView
  number: number
  onRemove?: (card: CardView) => void
  onEdit?: (word: Word) => void
  showStatus?: boolean
  footerActions?: ReactNode
}

function speakWord(word: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'en-US'
  utterance.rate = 0.88
  window.speechSynthesis.speak(utterance)
}

export function WordCard({ card, number, onRemove, onEdit, showStatus = false, footerActions }: WordCardProps) {
  const [flipped, setFlipped] = useState(false)
  const { settings } = useDatabase()
  const { word } = card
  const wordSize = word.word.length > 11 ? 'text-[26px]' : word.word.length > 8 ? 'text-[30px]' : 'text-[36px]'

  const handleSpeak = (event: MouseEvent) => {
    event.stopPropagation()
    speakWord(word.word)
  }

  return (
    <div className="perspective-card aspect-[2/3] w-[148px] sm:w-[164px] lg:w-[180px]">
      <motion.div
        className="relative h-full w-full preserve-3d cursor-pointer"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ y: -6 }}
        onClick={() => setFlipped((value) => !value)}
        aria-label={`${word.word} 卡片，点击翻转`}
      >
        {/* 正面：只显示单词、音标、编号。翻面后禁用指针命中，避免拦截背面按钮点击 */}
        <div
          className={`paper-grain absolute inset-0 backface-hidden flex flex-col rounded-[3px] border border-[#E3DBCD] bg-paper-card px-3.5 py-3.5 shadow-card transition-shadow duration-200 hover:shadow-card-hover ${flipped ? 'pointer-events-none' : 'pointer-events-auto'}`}
        >
          <div className="flex items-start justify-between">
            <span className="font-word text-[10px] tracking-[0.18em] text-paper-muted">{cardNumber(Math.max(number, 1) - 1)}</span>
            {showStatus && (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  card.status === 'mastered'
                    ? 'bg-paper-mastered'
                    : card.status === 'review'
                      ? 'bg-paper-review'
                      : 'bg-transparent'
                }`}
              />
            )}
          </div>

          <div className="flex flex-1 flex-col items-center justify-center px-1 text-center">
            <div className={`font-word font-semibold leading-[1.05] tracking-tight text-paper-ink ${wordSize}`}>
              {word.word}
            </div>
            {settings.showPhonetic && word.phonetic && (
              <div className="mt-2 font-word text-[11px] italic tracking-wide text-paper-muted">{word.phonetic}</div>
            )}
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="h-px w-8 bg-paper-line" />
            <span className="text-[9px] uppercase tracking-[0.22em] text-paper-muted/70">Tap to flip</span>
          </div>
        </div>

        {/* 背面：完整资料。未翻面时禁用指针命中，避免拦截正面点击翻转 */}
        <div
          className={`paper-grain absolute inset-0 backface-hidden rotate-y-180 flex flex-col rounded-[3px] border border-[#E3DBCD] bg-paper-card px-3.5 py-3 shadow-card transition-shadow duration-200 hover:shadow-card-hover ${flipped ? 'pointer-events-auto' : 'pointer-events-none'}`}
        >
          <div className="flex items-start justify-between gap-1.5 border-b border-paper-line pb-2">
            <div className="min-w-0">
              <div className="font-word text-[19px] font-semibold leading-tight text-paper-ink">{word.word}</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-paper-muted">
                {word.part_of_speech && <span className="italic">{word.part_of_speech}</span>}
                {settings.showPhonetic && word.phonetic && <span className="font-word">{word.phonetic}</span>}
              </div>
            </div>
            <div className="flex shrink-0 gap-0.5">
              {settings.speechEnabled && (
                <button
                  type="button"
                  onClick={handleSpeak}
                  aria-label="朗读单词"
                  className="rounded p-1 text-paper-muted transition-colors hover:bg-paper-ink/5 hover:text-paper-ink"
                >
                  <Volume2 size={13} />
                </button>
              )}
              {onEdit && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onEdit(word)
                  }}
                  aria-label="编辑单词"
                  className="rounded p-1 text-paper-muted transition-colors hover:bg-paper-ink/5 hover:text-paper-ink"
                >
                  <Pencil size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="mt-2 min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-0.5 text-left">
            {word.definition_zh && (
              <div className="font-serif text-[13px] font-semibold leading-relaxed text-[#111111]">{word.definition_zh}</div>
            )}
            {word.definition_en && (
              <div className="font-word text-[11px] italic leading-snug text-[#6B6456]">{word.definition_en}</div>
            )}

            {word.collocations.length > 0 && (
              <div>
                <div className="mb-1 text-[9px] uppercase tracking-[0.16em] text-paper-muted">Collocations</div>
                <div className="flex flex-wrap gap-1">
                  {word.collocations.slice(0, 4).map((item) => (
                    <span
                      key={item}
                      className="rounded-sm border border-paper-line bg-[#F3EFE6] px-1.5 py-0.5 font-word text-[10px] leading-tight text-[#5C5548]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {word.examples.length > 0 && (
              <div className="space-y-1.5">
                {word.examples.slice(0, 2).map((example, index) => (
                  <div key={`${example.en}-${index}`}>
                    <div className="font-word text-[11px] italic leading-snug text-paper-ink">“{example.en}”</div>
                    {example.zh && <div className="mt-0.5 text-[10px] leading-snug text-paper-muted">{example.zh}</div>}
                  </div>
                ))}
              </div>
            )}

            {!word.definition_zh && !word.definition_en && !word.collocations.length && !word.examples.length && (
              <div className="py-3 text-center text-[10px] text-paper-muted">只有单词，暂无释义。<br />点击编辑可补全资料。</div>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between gap-1 border-t border-paper-line pt-2">
            <span className="text-[9px] uppercase tracking-[0.16em] text-paper-muted/70">Tap to flip</span>
            {footerActions ??
              (onRemove && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onRemove(card)
                  }}
                  className="inline-flex items-center gap-0.5 rounded-sm border border-paper-line px-1.5 py-1 text-[10px] font-medium text-[#6B6456] transition-colors hover:border-paper-muted hover:bg-paper-ink/5 hover:text-paper-ink"
                >
                  Remove <ArrowUpRight size={11} />
                </button>
              ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
