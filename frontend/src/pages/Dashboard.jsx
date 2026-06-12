import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { statsApi, sessionsApi } from '@/utils/api'
import { useStore } from '@/store'
import {
  Flame, Clock, BookOpen, Star, Zap, Target,
  TrendingUp, Award, Calendar, ArrowRight
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { format, subDays } from 'date-fns'
import clsx from 'clsx'

const FADE_UP = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4 }
}

function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="glass-bright glow-border rounded-2xl p-5 relative overflow-hidden group"
    >
      <div
        className="orb w-24 h-24 -top-8 -right-8 opacity-20 group-hover:opacity-40 transition-opacity duration-500"
        style={{ background: color }}
      />
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: `${color}22`, border: `1px solid ${color}44` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      <div className="text-3xl font-display font-bold text-frost mb-1">{value}</div>
      <div className="text-sm font-display font-medium text-shimmer/80">{label}</div>
      {sub && <div className="text-xs text-shimmer/40 mt-1">{sub}</div>}
    </motion.div>
  )
}

export default function Dashboard() {
  const { subjects, stats, setStats, sessions } = useStore()
  const [weeklyData, setWeeklyData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [overviewData, weeklyRaw] = await Promise.all([
          statsApi.getOverview(),
          sessionsApi.getWeekly()
        ])
        setStats(overviewData)

        const daily = weeklyRaw.daily_minutes || {}
        const chartData = Array.from({ length: 7 }, (_, i) => {
          const date = subDays(new Date(), 6 - i)
          const key = format(date, 'yyyy-MM-dd')
          return {
            day: format(date, 'EEE'),
            minutes: Math.round(daily[key] || 0),
            hours: +(((daily[key] || 0) / 60).toFixed(1))
          }
        })
        setWeeklyData(chartData)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const todayHours = stats ? (stats.today_minutes / 60).toFixed(1) : '0'

  return (
    <div className="space-y-6">
      {/* Hero greeting */}
      <motion.div
        {...FADE_UP}
        className="glass-bright glow-border rounded-2xl p-6 flex items-center justify-between overflow-hidden relative"
      >
        <div className="orb w-64 h-64 -right-20 -top-20 opacity-10" style={{ background: '#8B5CF6' }} />
        <div className="orb w-32 h-32 right-40 bottom-0 opacity-15" style={{ background: '#E879F9' }} />
        <div className="relative z-10">
          <div className="label mb-2">Welcome back, Scholar</div>
          <h2 className="font-display text-3xl font-bold text-frost mb-2">
            Ready to <span className="text-gradient">focus?</span>
          </h2>
          <p className="text-shimmer/60 text-sm max-w-sm">
            You've studied {todayHours}h today. Keep the momentum going — your future self thanks you.
          </p>
          <div className="flex items-center gap-3 mt-4">
            <div className="flex items-center gap-1.5 bg-pulse/20 border border-pulse/30 rounded-lg px-3 py-1.5">
              <Flame size={13} className="text-amber" />
              <span className="text-xs font-display font-semibold text-shimmer">
                {stats?.study_streak_days || 0} day streak
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-mint/10 border border-mint/30 rounded-lg px-3 py-1.5">
              <Target size={13} className="text-mint" />
              <span className="text-xs font-display font-semibold text-shimmer">
                {stats?.overall_progress || 0}% goal
              </span>
            </div>
          </div>
        </div>
        <div className="hidden lg:flex items-center justify-center w-32 h-32 rounded-2xl bg-pulse/10 border border-pulse/20 relative">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-xl border border-dashed border-pulse/30"
          />
          <Zap size={40} className="text-pulse" />
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Clock} label="Today's Focus" value={`${todayHours}h`} sub="study time" color="#8B5CF6" delay={0.05} />
        <StatCard icon={Flame} label="Streak" value={`${stats?.study_streak_days || 0}d`} sub="consecutive days" color="#FBBF24" delay={0.1} />
        <StatCard icon={BookOpen} label="Subjects" value={stats?.total_subjects || 0} sub="active courses" color="#22D3EE" delay={0.15} />
        <StatCard icon={Award} label="Sessions" value={stats?.total_sessions || 0} sub="total pomodoros" color="#34D399" delay={0.2} />
      </div>

      {/* Chart + subject progress */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        {/* Weekly chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
          className="xl:col-span-3 glass glow-border rounded-2xl p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="label mb-1">Weekly Overview</div>
              <div className="font-display font-bold text-frost">Study Hours</div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-mint font-display">
              <TrendingUp size={13} />
              This week
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="day"
                tick={{ fill: '#C4B5FD88', fontSize: 11, fontFamily: 'Space Grotesk' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: '#0d0820',
                  border: '1px solid rgba(139,92,246,0.3)',
                  borderRadius: '10px',
                  color: '#DDD6FE',
                  fontSize: 12,
                  fontFamily: 'Space Grotesk'
                }}
                formatter={(v) => [`${v}h`, 'Study Time']}
              />
              <Area
                type="monotone"
                dataKey="hours"
                stroke="#8B5CF6"
                strokeWidth={2.5}
                fill="url(#grad)"
                dot={{ fill: '#8B5CF6', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, fill: '#A78BFA', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Subject progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="xl:col-span-2 glass glow-border rounded-2xl p-5"
        >
          <div className="label mb-3">Subject Progress</div>
          <div className="space-y-3">
            {subjects.length === 0 ? (
              <div className="text-center py-8 text-shimmer/40 text-sm">
                No subjects yet. Add one to get started!
              </div>
            ) : (
              subjects.slice(0, 5).map((subj, i) => {
                const pct = Math.min(100, Math.round((subj.studied_hours / subj.target_hours) * 100))
                return (
                  <motion.div
                    key={subj.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.05 }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{subj.icon}</span>
                        <span className="text-sm font-display text-shimmer truncate max-w-[100px]">{subj.name}</span>
                      </div>
                      <span className="text-xs font-mono text-shimmer/50">{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <motion.div
                        className="progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.4 + i * 0.05, duration: 0.6 }}
                        style={{ background: `linear-gradient(90deg, ${subj.color}88, ${subj.color})` }}
                      />
                    </div>
                  </motion.div>
                )
              })
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
