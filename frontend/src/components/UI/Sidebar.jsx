import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import {
  LayoutDashboard, Timer, Bookmark, BookOpen,
  FolderOpen, BarChart2, ChevronLeft, ChevronRight,
  Zap, Moon
} from 'lucide-react'
import clsx from 'clsx'

const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'timer', icon: Timer, label: 'Pomodoro' },
  { id: 'subjects', icon: BookOpen, label: 'Subjects' },
  { id: 'bookmarks', icon: Bookmark, label: 'Bookmarks' },
  { id: 'files', icon: FolderOpen, label: 'Materials' },
  { id: 'analytics', icon: BarChart2, label: 'Analytics' },
]

export default function Sidebar() {
  const { activeTab, setActiveTab, sidebarOpen, setSidebarOpen } = useStore()

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 240 : 72 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative z-20 flex flex-col h-full glass border-r border-pulse/10 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-pulse/10">
        <motion.div
          className="flex items-center gap-3 min-w-0"
          animate={{ gap: sidebarOpen ? 12 : 0 }}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pulse to-neon flex items-center justify-center flex-shrink-0 shadow-glow-md">
            <Zap size={18} className="text-white" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="font-display font-bold text-lg text-gradient whitespace-nowrap"
              >
                StudyFlow
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <motion.button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={clsx(
                'w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative',
                active
                  ? 'bg-pulse/20 text-glow'
                  : 'text-shimmer/60 hover:text-shimmer hover:bg-aurora'
              )}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.97 }}
            >
              {active && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-xl bg-pulse/15 border border-pulse/30"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                />
              )}
              <Icon size={19} className="flex-shrink-0 relative z-10" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="font-display text-sm font-medium relative z-10 whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {!sidebarOpen && (
                <div className="absolute left-14 bg-nebula border border-pulse/30 text-shimmer text-xs font-display px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity shadow-glow-sm">
                  {item.label}
                </div>
              )}
            </motion.button>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-pulse/10">
        <motion.button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-shimmer/50 hover:text-shimmer hover:bg-aurora transition-all duration-200"
          whileTap={{ scale: 0.95 }}
        >
          {sidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </motion.button>
      </div>
    </motion.aside>
  )
}
