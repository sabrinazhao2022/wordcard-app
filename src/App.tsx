import { useMemo, useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { AddWordDialog } from './components/dialogs/AddWordDialog'
import { FinishSessionDialog } from './components/dialogs/FinishSessionDialog'
import { ImportDialog } from './components/dialogs/ImportDialog'
import { RemoveDialog } from './components/dialogs/RemoveDialog'
import { SettingsDialog } from './components/dialogs/SettingsDialog'
import { ToastProvider } from './components/ui/Toast'
import { UIContext, type UIContextValue } from './hooks/useUI'
import { completeTodaySession, getStudySessions } from './services/sessionService'
import { DecksPage } from './pages/DecksPage'
import { DeskPage } from './pages/DeskPage'
import { MasteredPage } from './pages/MasteredPage'
import { ReviewPage } from './pages/ReviewPage'
import { StatisticsPage } from './pages/StatisticsPage'
import type { CardView, PageId, StudySession, Word } from './types'

function App() {
  const [page, setPage] = useState<PageId>('desk')
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [editingWord, setEditingWord] = useState<Word | null>(null)
  const [removeCard, setRemoveCard] = useState<CardView | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [finishOpen, setFinishOpen] = useState(false)
  const [finishSession, setFinishSession] = useState<StudySession | null>(null)

  const openFinishSession = () => {
    // 点击即保存当天进度快照（本地），再展示完成弹窗
    const session = completeTodaySession()
    setFinishSession(session)
    setFinishOpen(true)
  }

  const openAddWord = () => {
    setEditingWord(null)
    setAddOpen(true)
  }
  const openEditWord = (word: Word) => {
    setEditingWord(word)
    setAddOpen(true)
  }

  // 切换页面时清空搜索词：顶栏搜索是全站共享的，
  // 残留的关键词会把目标页面过滤成"空列表"，看起来像页面没内容。
  const changePage = (next: PageId) => {
    setPage(next)
    setSearch('')
  }

  const uiValue: UIContextValue = useMemo(
    () => ({
      page,
      setPage: changePage,
      search,
      setSearch,
      openAddWord,
      openEditWord,
      openRemove: setRemoveCard,
      openImport: () => setImportOpen(true),
      openSettings: () => setSettingsOpen(true),
      openFinishSession,
    }),
    [page, search],
  )

  const renderPage = () => {
    switch (page) {
      case 'desk':
        return <DeskPage />
      case 'review':
        return <ReviewPage />
      case 'mastered':
        return <MasteredPage />
      case 'decks':
        return <DecksPage />
      case 'statistics':
        return <StatisticsPage />
    }
  }

  return (
    <ToastProvider>
      <UIContext.Provider value={uiValue}>
        <AppLayout>
          {/* 只做进场淡入，不做退场动画：mode="wait" 的退场回调一旦丢失，
              旧页面会停在 opacity:0，新页面永远不挂载，内容区就变成空白。 */}
          <div key={page} className="page-enter">
            {renderPage()}
          </div>
        </AppLayout>

        <AddWordDialog open={addOpen} onClose={() => setAddOpen(false)} editingWord={editingWord} />
        <RemoveDialog card={removeCard} onClose={() => setRemoveCard(null)} />
        <ImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
        <SettingsDialog
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          onImport={() => {
            setSettingsOpen(false)
            setImportOpen(true)
          }}
        />
        <FinishSessionDialog
          open={finishOpen}
          onClose={() => setFinishOpen(false)}
          session={finishSession}
          totalDays={getStudySessions().length}
        />
      </UIContext.Provider>
    </ToastProvider>
  )
}

export default App
