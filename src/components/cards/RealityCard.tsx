import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type RefObject } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Grip, Volume2 } from 'lucide-react'
import { useDatabase } from '../../hooks/useDatabase'
import { cardNumber } from '../../lib/utils'
import { DESK_CARD_H, DESK_CARD_W } from '../../services/deskLayoutService'
import type { DeskCardView } from '../../types'

interface RealityCardProps {
  view: DeskCardView
  x: number
  y: number
  rotation: number
  zIndex: number
  inStack: boolean
  isStackTop: boolean
  containerRef: RefObject<HTMLDivElement>
  onMove: (wordId: string, x: number, y: number, rotation: number) => void
  onDraw: () => void
  onRemove: () => void
}

interface DragState {
  pointerId: number
  grabX: number
  grabY: number
  startX: number
  startY: number
  moved: boolean
  x: number
  y: number
}

function speakWord(word: string) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(word)
  utterance.lang = 'en-US'
  utterance.rate = 0.88
  window.speechSynthesis.speak(utterance)
}

export function RealityCard({
  view,
  x,
  y,
  rotation,
  zIndex,
  inStack,
  isStackTop,
  containerRef,
  onMove,
  onDraw,
  onRemove,
}: RealityCardProps) {
  const [flipped, setFlipped] = useState(false)
  const [live, setLive] = useState({ x, y })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<DragState | null>(null)
  const { settings } = useDatabase()
  const { word } = view
  const wordSize = word.word.length > 11 ? 'text-[26px]' : word.word.length > 8 ? 'text-[31px]' : 'text-[38px]'

  useEffect(() => {
    setLive({ x, y })
  }, [x, y])

  useEffect(() => {
    if (inStack) setFlipped(false)
  }, [inStack])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (inStack) return
    if ((event.target as HTMLElement).closest('button')) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    drag.current = {
      pointerId: event.pointerId,
      grabX: event.clientX - rect.left - live.x,
      grabY: event.clientY - rect.top - live.y,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      x: live.x,
      y: live.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.pointerId !== event.pointerId) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const dx = event.clientX - state.startX
    const dy = event.clientY - state.startY
    if (!state.moved && Math.abs(dx) + Math.abs(dy) < 5) return
    state.moved = true
    const nextX = Math.min(Math.max(event.clientX - rect.left - state.grabX, 8), Math.max(8, rect.width - DESK_CARD_W - 8))
    const nextY = Math.min(Math.max(event.clientY - rect.top - state.grabY, 8), Math.max(8, rect.height - DESK_CARD_H - 8))
    state.x = nextX
    state.y = nextY
    setLive({ x: nextX, y: nextY })
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.pointerId !== event.pointerId) return
    drag.current = null
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (state.moved) {
      onMove(word.id, state.x, state.y, rotation)
    } else {
      setFlipped((value) => !value)
    }
  }

  const handleSpeak = (event: MouseEvent) => {
    event.stopPropagation()
    speakWord(word.word)
  }

  const style: CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: DESK_CARD_W,
    height: DESK_CARD_H,
    transform: `translate3d(${inStack ? x : live.x}px, ${inStack ? y : live.y}px, 0) rotate(${rotation}deg)`,
    transition: dragging ? 'none' : 'transform 0.46s cubic-bezier(0.22, 1, 0.36, 1)',
    zIndex,
    cursor: inStack ? (isStackTop ? 'pointer' : 'default') : dragging ? 'grabbing' : 'grab',
    touchAction: 'none',
  }

  return (
    <div
      style={style}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={inStack && isStackTop ? onDraw : undefined}
      aria-label={`${word.word} 现实卡片`}
    >
      <div className="perspective-card h-full w-full">
        <motion.div
          className="relative h-full w-full preserve-3d"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 正面 */}
          <div
            className={`paper-grain absolute inset-0 backface-hidden flex flex-col rounded-[4px] border border-[#E3DBCD] bg-paper-card px-4 py-3 ${
              dragging ? 'shadow-card-hover' : 'shadow-card'
            } ${flipped ? 'pointer-events-none' : 'pointer-events-auto'}`}
          >
            <div className="flex items-start justify-between">
              <span className="font-word text-[10px] tracking-[0.18em] text-paper-muted">
                {cardNumber(Math.max(view.number, 1) - 1)}
              </span>
              {!inStack && <Grip size={14} className="text-paper-muted/60" />}
            </div>

            <div className="flex flex-1 flex-col items-center justify-center px-1 text-center">
              <div className={`font-word font-semibold leading-[1.05] tracking-tight text-paper-ink ${wordSize}`}>
                {word.word}
              </div>
              {settings.showPhonetic && word.phonetic && (
                <div className="mt-2 font-word text-[12px] italic tracking-wide text-paper-muted">{word.phonetic}</div>
              )}
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="h-px w-8 bg-paper-line" />
              <span className="text-[9px] uppercase tracking-[0.2em] text-paper-muted/70">
                {inStack ? (isStackTop ? '点击抽牌' : '') : '拖动 · 点击翻面'}
              </span>
            </div>
          </div>

          {/* 背面 */}
          <div
            className={`paper-grain absolute inset-0 backface-hidden rotate-y-180 flex flex-col rounded-[4px] border border-[#E3DBCD] bg-paper-card px-3.5 py-3 shadow-card ${flipped ? 'pointer-events-auto' : 'pointer-events-none'}`}
          >
            <div className="flex items-start justify-between gap-1 border-b border-paper-line pb-2">
              <div className="min-w-0">
                <div className="font-word text-[20px] font-semibold leading-tight text-paper-ink">{word.word}</div>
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
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    onRemove()
                  }}
                  aria-label="从桌面收起"
                  title="从桌面收起"
                  className="rounded p-1 text-paper-muted transition-colors hover:bg-paper-ink/5 hover:text-paper-ink"
                >
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </div>

            <div className="mt-2 min-h-0 flex-1 overflow-y-auto pr-0.5">
              <div className="font-serif text-[14px] font-semibold leading-relaxed text-[#111]">
                {word.definition_zh || '（暂无中文释义）'}
              </div>
              {word.definition_en && (
                <p className="mt-1.5 font-word text-[11px] italic leading-snug text-paper-muted">{word.definition_en}</p>
              )}
              {word.examples[0] && (
                <div className="mt-2 border-t border-paper-line pt-2">
                  <p className="font-word text-[10px] italic leading-snug text-[#5A564B]">{word.examples[0].en}</p>
                  {word.examples[0].zh && (
                    <p className="mt-0.5 font-serif text-[10px] leading-snug text-paper-muted">{word.examples[0].zh}</p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-1 text-center text-[9px] uppercase tracking-[0.18em] text-paper-muted/70">点击翻回</div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
