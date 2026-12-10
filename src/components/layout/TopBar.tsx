import { CheckCircle2, Plus, Search, Settings2, X } from 'lucide-react'
import { useUI } from '../../hooks/useUI'
import { Button } from '../ui/Button'
import { Logo } from './Logo'

export function TopBar() {
  const { search, setSearch, openAddWord, openSettings, openFinishSession, page, setPage } = useUI()

  return (
    <header className="sticky top-0 z-20 border-b border-paper-line bg-[#F3EFE6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[62px] max-w-[1440px] items-center gap-3 px-4 sm:px-7 lg:px-9">
        <button type="button" onClick={() => setPage('desk')} className="shrink-0" aria-label="返回 Desk">
          <span className="lg:hidden">
            <Logo mark />
          </span>
          <span className="hidden lg:block">
            <Logo compact />
          </span>
        </button>

        <div className="relative min-w-0 flex-1 lg:max-w-md">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-paper-muted" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              if (event.target.value && page === 'statistics') setPage('desk')
            }}
            placeholder="Search your words…"
            aria-label="搜索单词"
            className="h-9 w-full rounded-md border border-paper-line bg-[#FAF7EF] pl-9 pr-8 text-sm text-paper-ink placeholder:text-paper-muted/80 transition-colors focus:border-paper-review focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="清除搜索"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-paper-muted hover:text-paper-ink"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openFinishSession}
            aria-label="完成今日学习"
            title="完成今日学习，保存进度"
            className="flex h-9 items-center gap-1.5 rounded-md border border-[#7C8F6E] bg-paper-mastered/15 px-2 text-[#4E6443] transition-colors hover:bg-paper-mastered/25 sm:px-3"
          >
            <CheckCircle2 size={16} strokeWidth={1.8} />
            <span className="hidden text-sm font-semibold xl:inline">完成今日学习</span>
          </button>
          <Button variant="primary" size="sm" onClick={openAddWord} icon={<Plus size={15} />}>
            <span className="hidden sm:inline">Add Word</span>
            <span className="sm:hidden">Add</span>
          </Button>
          <button
            type="button"
            onClick={openSettings}
            aria-label="设置"
            className="hidden rounded-md p-2 text-[#6B6456] transition-colors hover:bg-paper-ink/5 hover:text-paper-ink lg:block"
          >
            <Settings2 size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
