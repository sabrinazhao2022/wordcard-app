import { useUI } from '../../hooks/useUI'
import { NAV_ITEMS } from './navItems'

export function MobileNav() {
  const { page, setPage } = useUI()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-paper-line bg-[#F3EFE6]/97 backdrop-blur-sm lg:hidden">
      <div className="flex h-16 items-stretch justify-around px-1" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = page === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPage(id)}
              className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[10px] tracking-wide transition-colors ${
                active ? 'font-semibold text-paper-ink' : 'text-paper-muted'
              }`}
            >
              {active && <span className="absolute top-0 h-[2px] w-8 bg-paper-ink" />}
              <Icon size={19} strokeWidth={active ? 2 : 1.6} />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
