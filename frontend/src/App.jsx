import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'
import { useStore } from '@/store'
import { subjectsApi, filesApi, bookmarksApi } from '@/utils/api'
import StarField from '@/components/UI/StarField'
import Sidebar from '@/components/UI/Sidebar'
import Header from '@/components/UI/Header'
import Dashboard from '@/pages/Dashboard'
import TimerPage from '@/pages/TimerPage'
import SubjectsPage from '@/pages/SubjectsPage'
import BookmarksPage from '@/pages/BookmarksPage'
import FilesPage from '@/pages/FilesPage'
import AnalyticsPage from '@/pages/AnalyticsPage'

const PAGE_MAP = {
  dashboard: Dashboard,
  timer: TimerPage,
  subjects: SubjectsPage,
  bookmarks: BookmarksPage,
  files: FilesPage,
  analytics: AnalyticsPage,
}

const PAGE_VARIANTS = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
}

export default function App() {
  const { activeTab, setSubjects, setFiles, setBookmarks } = useStore()
  const ActivePage = PAGE_MAP[activeTab] || Dashboard

  // Preload shared data on boot
  useEffect(() => {
    subjectsApi.getAll().then(setSubjects).catch(() => {})
    filesApi.getAll().then(setFiles).catch(() => {})
    bookmarksApi.getAll().then(setBookmarks).catch(() => {})
  }, [])

  return (
    <div className="flex h-screen overflow-hidden relative">
      {/* Background stars */}
      <StarField />

      {/* Ambient orbs */}
      <div className="orb w-96 h-96 -left-48 top-0 opacity-20 fixed" style={{ background: '#3b1f6e', filter: 'blur(100px)' }} />
      <div className="orb w-64 h-64 right-0 bottom-0 opacity-15 fixed" style={{ background: '#1a0a55', filter: 'blur(80px)' }} />

      {/* Sidebar */}
      <div className="relative z-20 h-full flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={PAGE_VARIANTS}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            >
              <ActivePage />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#1e1040',
            border: '1px solid rgba(139,92,246,0.35)',
            color: '#DDD6FE',
            fontFamily: 'Space Grotesk',
            fontSize: 13,
            borderRadius: 12,
            boxShadow: '0 8px 32px rgba(139,92,246,0.25)',
          },
        }}
      />
    </div>
  )
}
