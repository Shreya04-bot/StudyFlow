import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { statsApi, sessionsApi } from '@/utils/api'
import { useStore } from '@/store'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { format, subDays } from 'date-fns'
import { TrendingUp, Clock, Zap, Target } from 'lucide-react'

const PALETTE = ['#8B5CF6', '#E879F9', '#22D3EE', '#34D399', '#FBBF24', '#FB7185', '#A78BFA']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-bright border border-pulse/30 rounded-xl px-4 py-3 text-sm font-display shadow-glow-sm">
      <div className="text-shimmer/60 text-xs mb-1">{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }} className="font-semibold">
          {p.value} {p.name === 'hours' ? 'h' : 'min'}
        </div>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const { subjects, stats, setStats } = useStore()
  const [breakdown, setBreakdown] = useState([])
  const [weeklyData, setWeeklyData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [overviewData, bdData, weeklyRaw] = await Promise.all([
          statsApi.getOverview(),
          statsApi.getSubjectBreakdown(),
          sessionsApi.getWeekly()
        ])
        setStats(overviewData)
        setBreakdown(bdData)

        const daily = weeklyRaw.daily_minutes || {}
        const chartData = Array.from({ length: 7 }, (_, i) => {
          const date = subDays(new Date(), 6 - i)
          const key = format(date, 'yyyy-MM-dd')
          return {
            day: format(date, 'EEE'),
            hours: +(((daily[key] || 0) / 60).toFixed(1)),
          }
        })
        setWeeklyData(chartData)
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const radarData = breakdown.map(s => ({
    subject: s.name.slice(0, 8),
    completion: s.progress,
    fullMark: 100,
  }))

  const pieData = breakdown.map((s, i) => ({
    name: `${s.icon} ${s.name}`,
    value: s.sessions_count,
    color: s.color || PALETTE[i % PALETTE.length]
  })).filter(d => d.value > 0)

  return (
    <div className="space-y-6">
      <div className="label mb-1">Learning Intelligence</div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          { label: 'Total Hours', value: `${stats?.total_studied_hours || 0}h`, icon: Clock, color: '#8B5CF6' },
          { label: 'Weekly Study', value: `${Math.round((stats?.weekly_minutes || 0) / 60 * 10) / 10}h`, icon: TrendingUp, color: '#22D3EE' },
          { label: 'Overall Goal', value: `${stats?.overall_progress || 0}%`, icon: Target, color: '#34D399' },
          { label: 'Streak', value: `${stats?.study_streak_days || 0} days`, icon: Zap, color: '#FBBF24' },
        ].map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass glow-border rounded-2xl p-4"
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} style={{ color: kpi.color }} />
                <div className="text-xs text-shimmer/50 font-display">{kpi.label}</div>
              </div>
              <div className="text-2xl font-display font-bold text-frost">{kpi.value}</div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Weekly bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass glow-border rounded-2xl p-5"
        >
          <div className="label mb-1">7-Day Study Hours</div>
          <div className="font-display font-bold text-frost mb-4">Weekly Activity</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyData} barSize={28}>
              <XAxis dataKey="day" tick={{ fill: '#C4B5FD88', fontSize: 11, fontFamily: 'Space Grotesk' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="hours" name="hours" radius={[6, 6, 0, 0]}>
                {weeklyData.map((_, i) => (
                  <Cell key={i} fill={`rgba(139,92,246,${0.4 + (i / weeklyData.length) * 0.6})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Subject radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass glow-border rounded-2xl p-5"
        >
          <div className="label mb-1">Subject Balance</div>
          <div className="font-display font-bold text-frost mb-4">Completion Radar</div>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(139,92,246,0.2)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#C4B5FD88', fontSize: 10, fontFamily: 'Space Grotesk' }} />
                <Radar dataKey="completion" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.25} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-shimmer/30 text-sm">
              Add subjects and study sessions to see radar
            </div>
          )}
        </motion.div>

        {/* Sessions pie */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass glow-border rounded-2xl p-5"
        >
          <div className="label mb-1">Session Distribution</div>
          <div className="font-display font-bold text-frost mb-4">By Subject</div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((d, i) => (
                    <Cell key={i} fill={d.color} style={{ filter: `drop-shadow(0 0 6px ${d.color}80)` }} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#0d0820', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 10, color: '#DDD6FE', fontSize: 12 }}
                  formatter={(v) => [`${v} sessions`]}
                />
                <Legend
                  formatter={(v) => <span style={{ color: '#C4B5FD', fontSize: 11, fontFamily: 'Space Grotesk' }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[220px] text-shimmer/30 text-sm">
              Complete some study sessions first
            </div>
          )}
        </motion.div>

        {/* Subject leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass glow-border rounded-2xl p-5"
        >
          <div className="label mb-1">Top Subjects</div>
          <div className="font-display font-bold text-frost mb-4">By Hours Studied</div>
          <div className="space-y-3">
            {breakdown.length === 0 ? (
              <div className="text-center py-8 text-shimmer/30 text-sm">No data yet</div>
            ) : (
              [...breakdown]
                .sort((a, b) => b.studied_hours - a.studied_hours)
                .map((s, i) => (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                    className="flex items-center gap-3"
                  >
                    <div className="text-lg font-display font-bold text-shimmer/30 w-5 text-right">{i + 1}</div>
                    <span className="text-lg">{s.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-sm font-display text-shimmer truncate">{s.name}</div>
                        <div className="text-xs font-mono text-shimmer/50 ml-2">{s.studied_hours.toFixed(1)}h</div>
                      </div>
                      <div className="progress-bar">
                        <motion.div
                          className="h-full rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${s.progress}%` }}
                          transition={{ duration: 0.7, delay: 0.5 + i * 0.05 }}
                          style={{ background: `linear-gradient(90deg, ${s.color}88, ${s.color})` }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
