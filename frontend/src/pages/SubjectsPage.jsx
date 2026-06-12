import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { subjectsApi } from '@/utils/api'
import { Plus, Trash2, Edit3, Check, X, Clock, Target, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const ICONS = ['📚', '🔬', '💻', '🎨', '🧮', '🌍', '🎵', '⚡', '🧠', '💡', '🔭', '🏛️']
const COLORS = ['#8B5CF6', '#EC4899', '#22D3EE', '#34D399', '#FBBF24', '#FB7185', '#A78BFA', '#6EE7B7']

function SubjectCard({ subj, onDelete }) {
  const pct = Math.min(100, Math.round((subj.studied_hours / subj.target_hours) * 100))

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass glow-border rounded-2xl p-5 relative group"
    >
      <div
        className="orb w-32 h-32 -right-8 -top-8 opacity-10 group-hover:opacity-20 transition-opacity duration-500"
        style={{ background: subj.color }}
      />
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
            style={{ background: `${subj.color}20`, border: `1px solid ${subj.color}40` }}
          >
            {subj.icon}
          </div>
          <div>
            <div className="font-display font-bold text-frost text-lg">{subj.name}</div>
            {subj.deadline && (
              <div className="text-xs text-shimmer/40 font-mono mt-0.5">
                Due: {new Date(subj.deadline).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(subj.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg text-rose/60 hover:text-rose hover:bg-rose/10"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Stats row */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 bg-cosmos/60 rounded-lg px-3 py-2 text-center">
          <div className="font-display font-bold text-lg" style={{ color: subj.color }}>
            {subj.studied_hours.toFixed(1)}h
          </div>
          <div className="text-xs text-shimmer/40">Studied</div>
        </div>
        <div className="flex-1 bg-cosmos/60 rounded-lg px-3 py-2 text-center">
          <div className="font-display font-bold text-lg text-shimmer/80">
            {subj.target_hours}h
          </div>
          <div className="text-xs text-shimmer/40">Target</div>
        </div>
        <div className="flex-1 bg-cosmos/60 rounded-lg px-3 py-2 text-center">
          <div className="font-display font-bold text-lg text-mint">
            {pct}%
          </div>
          <div className="text-xs text-shimmer/40">Done</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="progress-bar">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay: 0.1 }}
          style={{
            background: `linear-gradient(90deg, ${subj.color}88, ${subj.color})`,
            boxShadow: `0 0 8px ${subj.color}60`
          }}
        />
      </div>

      {subj.notes && (
        <p className="text-xs text-shimmer/40 mt-3 line-clamp-2">{subj.notes}</p>
      )}
    </motion.div>
  )
}

function AddSubjectModal({ onClose, onAdd }) {
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('📚')
  const [color, setColor] = useState('#8B5CF6')
  const [targetHours, setTargetHours] = useState(10)
  const [deadline, setDeadline] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    try {
      const subject = await subjectsApi.create({
        name: name.trim(), icon, color,
        target_hours: Number(targetHours),
        deadline: deadline || null,
        notes: notes || null,
      })
      onAdd(subject)
      toast.success('Subject added!', { style: { background: '#1e1040', border: '1px solid #8B5CF655', color: '#DDD6FE' } })
      onClose()
    } catch (e) {
      toast.error('Failed to add subject')
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-void/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="glass-bright glow-border rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-xl text-frost">Add Subject</h3>
          <button onClick={onClose} className="text-shimmer/40 hover:text-shimmer">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            className="input-field"
            placeholder="Subject name (e.g. Algorithms, Physics)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />

          <div>
            <div className="label mb-2">Icon</div>
            <div className="flex flex-wrap gap-2">
              {ICONS.map((i) => (
                <button
                  key={i} type="button"
                  onClick={() => setIcon(i)}
                  className={clsx('w-9 h-9 rounded-lg text-lg transition-all', icon === i ? 'bg-pulse/30 border-2 border-pulse' : 'bg-cosmos hover:bg-aurora border border-pulse/10')}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="label mb-2">Color</div>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c} type="button"
                  onClick={() => setColor(c)}
                  className={clsx('w-8 h-8 rounded-lg transition-all', color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-cosmos scale-110' : '')}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="label mb-1">Target Hours</div>
              <input
                type="number" min="1" max="1000"
                className="input-field"
                value={targetHours}
                onChange={(e) => setTargetHours(e.target.value)}
              />
            </div>
            <div>
              <div className="label mb-1">Deadline (optional)</div>
              <input
                type="date"
                className="input-field"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>

          <textarea
            className="input-field resize-none"
            placeholder="Notes (optional)"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? 'Adding...' : <><Plus size={16} /> Add Subject</>}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default function SubjectsPage() {
  const { subjects, setSubjects, addSubject, removeSubject } = useStore()
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    subjectsApi.getAll().then(setSubjects).catch(console.error)
  }, [])

  const handleDelete = async (id) => {
    try {
      await subjectsApi.delete(id)
      removeSubject(id)
      toast.success('Subject removed')
    } catch (e) {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="label mb-1">Timeline Tracker</div>
          <div className="font-display font-bold text-2xl text-frost">{subjects.length} Subjects</div>
        </div>
        <motion.button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus size={16} /> New Subject
        </motion.button>
      </div>

      {/* Timeline visualization */}
      {subjects.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass glow-border rounded-2xl p-5"
        >
          <div className="label mb-4">Progress Timeline</div>
          <div className="relative">
            <div className="absolute left-0 right-0 h-px bg-pulse/20 top-1/2" />
            <div className="flex justify-between relative">
              {subjects.map((subj, i) => {
                const pct = Math.min(100, (subj.studied_hours / subj.target_hours) * 100)
                return (
                  <div key={subj.id} className="flex flex-col items-center gap-2 px-2">
                    <div className="text-xs font-mono text-shimmer/50">{pct.toFixed(0)}%</div>
                    <motion.div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-lg relative z-10"
                      style={{
                        background: `${subj.color}30`,
                        border: `2px solid ${subj.color}`,
                        boxShadow: `0 0 12px ${subj.color}50`
                      }}
                      whileHover={{ scale: 1.2 }}
                    >
                      {subj.icon}
                    </motion.div>
                    <div className="text-xs font-display text-shimmer/70 text-center max-w-[60px] truncate">{subj.name}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <AnimatePresence>
          {subjects.map((subj) => (
            <SubjectCard key={subj.id} subj={subj} onDelete={handleDelete} />
          ))}
        </AnimatePresence>

        {subjects.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="col-span-3 text-center py-20 text-shimmer/30"
          >
            <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-display text-lg">No subjects yet</p>
            <p className="text-sm mt-1">Add your first subject to start tracking</p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <AddSubjectModal onClose={() => setShowModal(false)} onAdd={addSubject} />
        )}
      </AnimatePresence>
    </div>
  )
}
