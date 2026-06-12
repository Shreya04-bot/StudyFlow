import { useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { sessionsApi } from '@/utils/api'
import { Play, Pause, RotateCcw, SkipForward, Coffee, Brain, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const MODES = {
  focus:      { label: 'Focus',       duration: 25 * 60, color: '#8B5CF6', icon: Brain },
  shortBreak: { label: 'Short Break', duration: 5 * 60,  color: '#34D399', icon: Coffee },
  longBreak:  { label: 'Long Break',  duration: 15 * 60, color: '#22D3EE', icon: Coffee },
}

const RADIUS = 110
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export default function TimerPage() {
  const {
    timerRunning, setTimerRunning,
    timerMode, setTimerMode,
    timerSeconds, setTimerSeconds,
    selectedSubjectId, setSelectedSubjectId,
    pomodoroCount, incrementPomodoro,
    subjects,
  } = useStore()

  const intervalRef = useRef(null)
  const sessionStartRef = useRef(null)
  const mode = MODES[timerMode]
  const totalSeconds = mode.duration
  const progress = timerSeconds / totalSeconds
  const dashOffset = CIRCUMFERENCE * (1 - progress)

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const handleComplete = useCallback(async () => {
    setTimerRunning(false)
    clearInterval(intervalRef.current)

    if (timerMode === 'focus' && sessionStartRef.current) {
      const elapsed = Math.round((Date.now() - sessionStartRef.current) / 1000 / 60)
      if (elapsed >= 1 && selectedSubjectId) {
        try {
          await sessionsApi.create({
            subject_id: selectedSubjectId,
            duration_minutes: elapsed,
            session_type: 'pomodoro',
            completed: true,
          })
          toast.success(`🎉 Session saved! ${elapsed} min of focus`, {
            style: { background: '#1e1040', border: '1px solid #8B5CF655', color: '#DDD6FE' }
          })
        } catch (e) { console.error(e) }
      }
      incrementPomodoro()
    }

    // auto-switch mode
    if (timerMode === 'focus') {
      const newCount = pomodoroCount + 1
      const nextMode = newCount % 4 === 0 ? 'longBreak' : 'shortBreak'
      setTimerMode(nextMode)
      setTimerSeconds(MODES[nextMode].duration)
      toast(`☕ ${MODES[nextMode].label} time!`, {
        style: { background: '#1e1040', border: '1px solid #34D39955', color: '#DDD6FE' }
      })
    } else {
      setTimerMode('focus')
      setTimerSeconds(MODES.focus.duration)
      toast('🧠 Back to focus!', {
        style: { background: '#1e1040', border: '1px solid #8B5CF655', color: '#DDD6FE' }
      })
    }
  }, [timerMode, selectedSubjectId, pomodoroCount])

  useEffect(() => {
    if (timerRunning) {
      if (!sessionStartRef.current) sessionStartRef.current = Date.now()
      intervalRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            handleComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [timerRunning, handleComplete])

  const handleStart = () => {
    if (!timerRunning) sessionStartRef.current = Date.now()
    setTimerRunning(!timerRunning)
  }

  const handleReset = () => {
    setTimerRunning(false)
    sessionStartRef.current = null
    setTimerSeconds(mode.duration)
  }

  const handleSkip = () => {
    handleComplete()
  }

  const switchMode = (m) => {
    setTimerRunning(false)
    sessionStartRef.current = null
    setTimerMode(m)
    setTimerSeconds(MODES[m].duration)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Mode selector */}
      <div className="glass glow-border rounded-2xl p-2 flex gap-1">
        {Object.entries(MODES).map(([key, val]) => {
          const Icon = val.icon
          return (
            <motion.button
              key={key}
              onClick={() => switchMode(key)}
              className={clsx(
                'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-display font-medium transition-all duration-200',
                timerMode === key
                  ? 'text-white'
                  : 'text-shimmer/50 hover:text-shimmer'
              )}
              whileTap={{ scale: 0.97 }}
              style={timerMode === key ? {
                background: `${val.color}22`,
                border: `1px solid ${val.color}44`,
                color: val.color
              } : {}}
            >
              <Icon size={15} />
              {val.label}
            </motion.button>
          )
        })}
      </div>

      {/* Timer ring */}
      <motion.div
        className="glass glow-border rounded-3xl p-10 flex flex-col items-center"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="relative flex items-center justify-center mb-8">
          {/* Outer glow ring */}
          <div
            className="absolute rounded-full"
            style={{
              width: 280, height: 280,
              background: `radial-gradient(circle, ${mode.color}15 0%, transparent 70%)`,
              animation: timerRunning ? 'pulseGlow 2s ease-in-out infinite' : 'none'
            }}
          />

          <svg width={280} height={280} className="timer-ring">
            {/* Background ring */}
            <circle
              cx={140} cy={140} r={RADIUS}
              fill="none"
              stroke="rgba(139,92,246,0.1)"
              strokeWidth={8}
            />
            {/* Progress ring */}
            <motion.circle
              cx={140} cy={140} r={RADIUS}
              fill="none"
              stroke={mode.color}
              strokeWidth={8}
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="timer-ring-progress"
              style={{ filter: `drop-shadow(0 0 8px ${mode.color})` }}
            />
          </svg>

          {/* Time display */}
          <div className="absolute flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={formatTime(timerSeconds)}
                initial={{ opacity: 0.7, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="font-mono font-bold text-frost"
                style={{ fontSize: 56, letterSpacing: -2 }}
              >
                {formatTime(timerSeconds)}
              </motion.div>
            </AnimatePresence>
            <div className="text-xs font-display uppercase tracking-widest mt-1" style={{ color: mode.color }}>
              {mode.label}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4">
          <motion.button
            onClick={handleReset}
            className="w-12 h-12 rounded-xl glass-bright border border-pulse/20 flex items-center justify-center text-shimmer/60 hover:text-shimmer transition-all"
            whileTap={{ scale: 0.9 }}
            title="Reset"
          >
            <RotateCcw size={18} />
          </motion.button>

          <motion.button
            onClick={handleStart}
            className="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-lg transition-all duration-300 relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${mode.color}, ${mode.color}bb)`,
              boxShadow: `0 0 30px ${mode.color}60`
            }}
            whileHover={{ scale: 1.05, boxShadow: `0 0 50px ${mode.color}80` }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={timerRunning ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
            >
              {timerRunning ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
            </motion.div>
          </motion.button>

          <motion.button
            onClick={handleSkip}
            className="w-12 h-12 rounded-xl glass-bright border border-pulse/20 flex items-center justify-center text-shimmer/60 hover:text-shimmer transition-all"
            whileTap={{ scale: 0.9 }}
            title="Skip"
          >
            <SkipForward size={18} />
          </motion.button>
        </div>

        {/* Pomodoro count */}
        <div className="flex items-center gap-2 mt-6">
          {Array.from({ length: Math.max(4, (Math.floor(pomodoroCount / 4) + 1) * 4) }).map((_, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 rounded-full transition-all duration-300"
              style={{
                background: i < pomodoroCount ? '#8B5CF6' : 'rgba(139,92,246,0.2)',
                boxShadow: i < pomodoroCount ? '0 0 6px #8B5CF6' : 'none'
              }}
            />
          ))}
          <span className="text-xs text-shimmer/40 ml-2 font-mono">{pomodoroCount} sessions</span>
        </div>
      </motion.div>

      {/* Subject selector */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass glow-border rounded-2xl p-5"
      >
        <div className="label mb-3">Studying for</div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setSelectedSubjectId(null)}
            className={clsx(
              'flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-display transition-all',
              !selectedSubjectId
                ? 'bg-pulse/20 border-pulse/40 text-glow'
                : 'border-pulse/15 text-shimmer/50 hover:border-pulse/30 hover:text-shimmer'
            )}
          >
            <Zap size={15} />
            Free Study
          </button>
          {subjects.map((subj) => (
            <button
              key={subj.id}
              onClick={() => setSelectedSubjectId(subj.id)}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-display transition-all',
                selectedSubjectId === subj.id
                  ? 'border-opacity-50 text-white'
                  : 'border-pulse/15 text-shimmer/50 hover:border-pulse/30 hover:text-shimmer'
              )}
              style={selectedSubjectId === subj.id ? {
                background: `${subj.color}22`,
                borderColor: `${subj.color}55`
              } : {}}
            >
              <span>{subj.icon}</span>
              <span className="truncate">{subj.name}</span>
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
