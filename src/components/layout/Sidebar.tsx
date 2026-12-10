import { CheckCircle2, Settings2 } from 'lucide-react'
import { useUI } from '../../hooks/useUI'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navItems'

export function Sidebar() {
  const { page, setPage, openSettings, openFinishSession } = useUI()

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[228px] flex-col border-r border-paper-line bg-[#EFEAE0] px-5 py-7 lg:flex">
      <button type="button" onClick={() => setPage('desk')} className="mb-10 text-left" aria-label="返回 Desk">
        <Logo />
      </button>

      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = page === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPage(id)}
              className={`group flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors duration-150 ${
                active
                  ? 'bg-[#FAF7EF] font-semibold text-paper-ink shadow-[inset_2px_0_0_#29271F]'
                  : 'text-[#6B6456] hover:bg-[#FAF7EF]/70 hover:text-paper-ink'
              }`}
            >
              <Icon size={17} strokeWidth={active ? 2 : 1.7} />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>

      <div className="mt-auto border-t border-paper-line pt-4">
        <button
          type="button"
          onClick={openFinishSession}
          className="mb-2 flex w-full items-center justify-center gap-2 rounded-md border border-[#7C8F6E] bg-paper-mastered/15 px-3 py-2.5 text-sm font-semibold text-[#4E6443] transition-colors hover:bg-paper-mastered/25"
        >
          <CheckCircle2 size={17} strokeWidth={1.8} />
          <span>完成今日学习</span>
        </button>
        <button
          type="button"
          onClick={openSettings}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[#6B6456] transition-colors hover:bg-[#FAF7EF]/70 hover:text-paper-ink"
        >
          <Settings2 size={17} strokeWidth={1.7} />
          <span>Settings</span>
        </button>
        <p className="mt-3 px-3 text-[10px] leading-relaxed tracking-wide text-paper-muted/80">
          LOCAL MODE · 数据保存在本机
        </p>
      </div>
    </aside>
  )
}
