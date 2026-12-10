import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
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

  const uiValue: UIContextValue = useMemo(
    () => ({
      page,
      setPage,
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
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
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
