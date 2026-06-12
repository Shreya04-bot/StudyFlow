import { motion } from 'framer-motion'
import { Bell, Search, User, Moon } from 'lucide-react'
import { useStore } from '@/store'

const TAB_TITLES = {
  dashboard: { title: 'Dashboard', sub: 'Your cosmic study hub' },
  timer: { title: 'Pomodoro Timer', sub: 'Deep focus sessions' },
  subjects: { title: 'Subjects', sub: 'Track your learning journey' },
  bookmarks: { title: 'Smart Bookmarks', sub: 'Curated study resources' },
  files: { title: 'Study Materials', sub: 'Your uploaded resources' },
  analytics: { title: 'Analytics', sub: 'Visualize your progress' },
}

export default function Header() {
  const { activeTab } = useStore()
  const { title, sub } = TAB_TITLES[activeTab] || TAB_TITLES.dashboard

  return (
    <header className="h-16 flex items-center justify-between px-6 glass border-b border-pulse/10 relative z-10">
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="font-display font-bold text-xl text-frost">{title}</h1>
        <p className="text-xs text-shimmer/50 font-body">{sub}</p>
      </motion.div>

      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="relative hidden md:block">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-shimmer/40" />
          <input
            type="text"
            placeholder="Search anything..."
            className="bg-cosmos/60 border border-pulse/15 rounded-lg pl-9 pr-4 py-2 text-sm text-shimmer placeholder-shimmer/30 focus:outline-none focus:border-pulse/40 w-48 font-body"
          />
        </div>

        {/* Notification bell */}
        <button className="w-9 h-9 rounded-lg glass-bright border border-pulse/20 flex items-center justify-center text-shimmer/60 hover:text-shimmer transition-colors relative">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-neon" />
        </button>

        {/* Avatar */}
        <button className="w-9 h-9 rounded-lg bg-gradient-to-br from-pulse to-neon flex items-center justify-center shadow-glow-sm">
          <User size={15} className="text-white" />
        </button>
      </div>
    </header>
  )
}
