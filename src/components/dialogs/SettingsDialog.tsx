import { useState } from 'react'
import { Download, Import, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Modal } from '../ui/Modal'
import { useToast } from '../ui/Toast'
import { useDatabase } from '../../hooks/useDatabase'
import { clearAllData, resetToSeed } from '../../lib/store'
import { downloadCsv, downloadJson } from '../../services/importService'
import { updateSettings } from '../../services/wordService'

interface SettingsDialogProps {
  open: boolean
  onClose: () => void
  onImport: () => void
}

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (value: boolean) => void; label: string; description: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 border-b border-paper-line py-3 last:border-0">
      <span>
        <span className="block text-sm text-paper-ink">{label}</span>
        <span className="mt-0.5 block text-[11px] text-paper-muted">{description}</span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 shrink-0 accent-[#29271F]"
      />
    </label>
  )
}

export function SettingsDialog({ open, onClose, onImport }: SettingsDialogProps) {
  const db = useDatabase()
  const { toast } = useToast()
  const [confirm, setConfirm] = useState<'reset' | 'clear' | null>(null)

  const runDataAction = (action: 'reset' | 'clear') => {
    try {
      if (action === 'reset') resetToSeed()
      else clearAllData()
      toast(action === 'reset' ? '已恢复演示数据' : '所有数据已清空', 'success')
      setConfirm(null)
      onClose()
    } catch (error) {
      toast(error instanceof Error ? error.message : '操作失败', 'error')
    }
  }

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title="Settings"
        subtitle="本地模式 · 数据只保存在这台电脑的浏览器中"
        size="md"
      >
        <div className="space-y-6">
          <div>
            <div className="eyebrow mb-2">Card Display</div>
            <Toggle
              checked={db.settings.showPhonetic}
              onChange={(value) => updateSettings({ showPhonetic: value })}
              label="显示音标"
              description="在卡片正面和背面显示音标"
            />
            <Toggle
              checked={db.settings.speechEnabled}
              onChange={(value) => updateSettings({ speechEnabled: value })}
              label="发音按钮"
              description="使用浏览器自带的英语朗读功能"
            />
          </div>

          <div>
            <div className="eyebrow mb-3">Data</div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" icon={<Import size={14} />} onClick={onImport}>
                导入词典
              </Button>
              <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={() => downloadCsv(db)}>
                导出 CSV
              </Button>
              <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={() => downloadJson(db)}>
                备份 JSON
              </Button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-paper-muted">
              数据保存在浏览器 localStorage 中。清理浏览器数据会导致丢失，建议定期导出 JSON 备份。
            </p>
          </div>

          <div>
            <div className="eyebrow mb-3">Danger Zone</div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" icon={<RotateCcw size={14} />} onClick={() => setConfirm('reset')}>
                恢复演示数据
              </Button>
              <Button variant="danger" size="sm" icon={<Trash2 size={14} />} onClick={() => setConfirm('clear')}>
                清空所有数据
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={confirm === 'reset'}
        title="Restore Demo Data"
        description="这会覆盖当前所有单词和学习记录，恢复为内置的演示词库。建议先导出备份。"
        confirmLabel="Restore"
        danger
        onConfirm={() => runDataAction('reset')}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'clear'}
        title="Clear All Data"
        description="这会永久清空所有单词、词卡、词汇集、归档和复习记录，无法撤销。确定继续吗？"
        confirmLabel="Clear Everything"
        danger
        onConfirm={() => runDataAction('clear')}
        onCancel={() => setConfirm(null)}
      />
    </>
  )
}
