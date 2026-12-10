import { useRef, useState } from 'react'
import { Download, FileText, Upload } from 'lucide-react'
import { Button } from '../ui/Button'
import { Field, Select, Textarea } from '../ui/Field'
import { Modal } from '../ui/Modal'
import { useToast } from '../ui/Toast'
import { useDatabase } from '../../hooks/useDatabase'
import { CSV_HEADER, downloadText } from '../../lib/utils'
import { downloadCsv, importCsv, importJson, importPlainText, type ImportResult } from '../../services/importService'

type Format = 'auto' | 'text' | 'csv' | 'json'

const TEMPLATE_CSV = `${CSV_HEADER}\nephemeral,/ɪˈfemərəl/,adj.,短暂的；转瞬即逝的,Lasting for a very short time.,"ephemeral nature; ephemeral trend","Fame in the digital age is often ephemeral.","数字时代的名声往往转瞬即逝。","Academic English,GRE Vocabulary"\n`

const TEMPLATE_JSON = `[
  {
    "word": "ephemeral",
    "phonetic": "/ɪˈfemərəl/",
    "part_of_speech": "adj.",
    "definition_zh": "短暂的；转瞬即逝的",
    "definition_en": "Lasting for a very short time.",
    "collocations": ["ephemeral nature", "ephemeral trend"],
    "examples": [{ "en": "Fame in the digital age is often ephemeral.", "zh": "数字时代的名声往往转瞬即逝。" }],
    "decks": ["Academic English"]
  }
]
`

export function ImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const db = useDatabase()
  const { toast } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  const [format, setFormat] = useState<Format>('auto')
  const [text, setText] = useState('')
  const [deckId, setDeckId] = useState('')
  const [result, setResult] = useState<ImportResult | null>(null)

  const detectFormat = (content: string): Exclude<Format, 'auto'> => {
    const trimmed = content.trim()
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) return 'json'
    if (trimmed.includes(',') && /word/i.test(trimmed.split('\n')[0].slice(0, 120))) return 'csv'
    return 'text'
  }

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    const content = await file.text()
    setText(content)
    if (file.name.endsWith('.json')) setFormat('json')
    else if (file.name.endsWith('.csv')) setFormat('csv')
    else setFormat('text')
    setResult(null)
  }

  const handleImport = () => {
    if (!text.trim()) {
      toast('请先粘贴内容或选择文件', 'error')
      return
    }
    const actualFormat = format === 'auto' ? detectFormat(text) : format
    const deckIds = deckId ? [deckId] : []
    try {
      const outcome =
        actualFormat === 'json'
          ? importJson(text, deckIds)
          : actualFormat === 'csv'
            ? importCsv(text, deckIds)
            : importPlainText(text, deckIds)
      setResult(outcome)
      if (outcome.added > 0) {
        toast(`成功导入 ${outcome.added} 个单词${outcome.skipped ? `，跳过 ${outcome.skipped} 个重复` : ''}`, 'success')
      } else {
        toast('没有新单词被导入，请检查内容或格式', 'info')
      }
    } catch (error) {
      toast(error instanceof Error ? error.message : '导入失败', 'error')
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import Dictionary"
      subtitle="把你自己的词典做成单词卡"
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Close</Button>
          <Button variant="primary" onClick={handleImport}>Import Words</Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="rounded-md border border-paper-line bg-[#F3EFE6]/70 p-4 text-xs leading-relaxed text-[#6B6456]">
          <p className="font-medium text-paper-ink">支持三种格式：</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li><strong>纯文本</strong>：一行一个单词，也可用 <code>word | 中文释义</code>。</li>
            <li><strong>CSV</strong>：按固定列顺序，可用 Excel 编辑，首行表头可省略。</li>
            <li><strong>JSON</strong>：数组或 <code>{'{ "words": [...] }'}</code>，字段最完整。</li>
          </ol>
          <p className="mt-2">重复的单词会自动跳过；只有英文单词也可以导入，释义之后随时补全。</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Format" htmlFor="import-format">
            <Select id="import-format" value={format} onChange={(event) => setFormat(event.target.value as Format)}>
              <option value="auto">Auto detect</option>
              <option value="text">Plain text</option>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </Select>
          </Field>
          <Field label="Add to Deck" htmlFor="import-deck" hint="可选">
            <Select id="import-deck" value={deckId} onChange={(event) => setDeckId(event.target.value)}>
              <option value="">不指定</option>
              {db.decks.map((deck) => (
                <option key={deck.id} value={deck.id}>{deck.name}</option>
              ))}
            </Select>
          </Field>
        </div>

        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <span className="field-label mb-0">Paste content</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 text-[11px] text-paper-muted transition-colors hover:text-paper-ink"
              >
                <Upload size={13} /> 选择 .txt / .csv / .json 文件
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.csv,.json,text/csv,application/json,text/plain"
                className="hidden"
                onChange={(event) => void handleFile(event.target.files?.[0])}
              />
            </div>
          </div>
          <Textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              setResult(null)
            }}
            rows={8}
            placeholder={'ephemeral\nubiquitous\nmeticulous'}
            className="font-mono text-xs"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Download size={13} />}
            onClick={() => downloadText('wordcard-template.csv', TEMPLATE_CSV, 'text/csv;charset=utf-8')}
          >
            CSV 模板
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download size={13} />}
            onClick={() => downloadText('wordcard-template.json', TEMPLATE_JSON, 'application/json;charset=utf-8')}
          >
            JSON 模板
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Download size={13} />}
            onClick={() => downloadCsv(db)}
          >
            导出当前词库
          </Button>
        </div>

        {result && (
          <div className="rounded-md border border-paper-line bg-white/50 p-3 text-xs text-[#6B6456]">
            <div className="flex items-center gap-2 font-medium text-paper-ink">
              <FileText size={14} /> 导入完成
            </div>
            <div className="mt-1.5">新增 {result.added} 个 · 跳过重复 {result.skipped} 个 · 错误 {result.errors.length} 个</div>
            {result.errors.slice(0, 5).map((error) => (
              <div key={error} className="mt-1 text-[#8B4A44]">{error}</div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}
