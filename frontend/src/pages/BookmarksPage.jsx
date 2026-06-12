import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { bookmarksApi } from '@/utils/api'
import { Plus, Trash2, ExternalLink, Tag, Search, Bookmark, X, Globe } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

function BookmarkCard({ bm, onDelete }) {
  const { subjects } = useStore()
  const subject = subjects.find(s => s.id === bm.subject_id)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass glow-border rounded-xl p-4 group hover:border-pulse/30 transition-all duration-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-cosmos flex items-center justify-center flex-shrink-0 mt-0.5">
            {bm.favicon ? (
              <img src={bm.favicon} alt="" className="w-4 h-4 rounded" onError={(e) => { e.target.style.display='none' }} />
            ) : (
              <Globe size={14} className="text-pulse" />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-display font-semibold text-frost text-sm truncate">{bm.title}</div>
            <a
              href={bm.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-pulse/70 hover:text-pulse transition-colors truncate block"
            >
              {bm.url.replace(/^https?:\/\//, '').slice(0, 40)}
            </a>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
          <a
            href={bm.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-shimmer/40 hover:text-shimmer hover:bg-aurora transition-all"
          >
            <ExternalLink size={13} />
          </a>
          <button
            onClick={() => onDelete(bm.id)}
            className="p-1.5 rounded-lg text-rose/40 hover:text-rose hover:bg-rose/10 transition-all"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      {bm.description && (
        <p className="text-xs text-shimmer/50 mt-2 ml-11 line-clamp-2">{bm.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5 mt-3 ml-11">
        {subject && (
          <span
            className="text-xs font-display px-2 py-0.5 rounded-md border"
            style={{ color: subject.color, borderColor: `${subject.color}40`, background: `${subject.color}15` }}
          >
            {subject.icon} {subject.name}
          </span>
        )}
        {bm.tags.map(t => (
          <span key={t} className="tag">{t}</span>
        ))}
      </div>
    </motion.div>
  )
}

function AddBookmarkModal({ onClose, onAdd }) {
  const { subjects } = useStore()
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(false)

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault()
      setTags([...tags, tagInput.trim()])
      setTagInput('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!url.trim() || !title.trim()) return
    setLoading(true)
    try {
      const bookmark = await bookmarksApi.create({
        url: url.trim(),
        title: title.trim(),
        description: description.trim() || null,
        subject_id: subjectId || null,
        tags,
      })
      onAdd(bookmark)
      toast.success('Bookmark saved!', { style: { background: '#1e1040', border: '1px solid #8B5CF655', color: '#DDD6FE' } })
      onClose()
    } catch (e) {
      toast.error('Failed to save bookmark')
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
        className="glass-bright glow-border rounded-2xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-bold text-xl text-frost">Add Bookmark</h3>
          <button onClick={onClose} className="text-shimmer/40 hover:text-shimmer"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input className="input-field" placeholder="URL (https://...)" value={url} onChange={(e) => setUrl(e.target.value)} autoFocus />
          <input className="input-field" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="input-field resize-none" placeholder="Description (optional)" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          <select className="input-field" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            <option value="">No subject</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
          </select>
          <div>
            <input
              className="input-field"
              placeholder="Add tags (press Enter)"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={addTag}
            />
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((t, i) => (
                  <span key={i} className="tag flex items-center gap-1">
                    {t}
                    <button type="button" onClick={() => setTags(tags.filter((_, j) => j !== i))}><X size={10} /></button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? 'Saving...' : <><Plus size={16} /> Save Bookmark</>}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}

export default function BookmarksPage() {
  const { bookmarks, setBookmarks, addBookmark, removeBookmark, subjects } = useStore()
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [filterSubject, setFilterSubject] = useState('')
  const [filterTag, setFilterTag] = useState('')

  useEffect(() => {
    bookmarksApi.getAll().then(setBookmarks).catch(console.error)
  }, [])

  const handleDelete = async (id) => {
    try {
      await bookmarksApi.delete(id)
      removeBookmark(id)
      toast.success('Bookmark removed')
    } catch (e) {
      toast.error('Failed to delete')
    }
  }

  const filtered = bookmarks.filter(b => {
    const matchSearch = !search || b.title.toLowerCase().includes(search.toLowerCase()) || b.url.includes(search)
    const matchSubject = !filterSubject || b.subject_id === filterSubject
    const matchTag = !filterTag || b.tags.includes(filterTag)
    return matchSearch && matchSubject && matchTag
  })

  const allTags = [...new Set(bookmarks.flatMap(b => b.tags))]

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="label mb-1">Resource Library</div>
          <div className="font-display font-bold text-2xl text-frost">{bookmarks.length} Bookmarks</div>
        </div>
        <motion.button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus size={16} /> Add Bookmark
        </motion.button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-shimmer/40" />
          <input
            className="input-field pl-9"
            placeholder="Search bookmarks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="input-field w-44" value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
          <option value="">All subjects</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
        </select>
      </div>

      {/* Tag filters */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterTag('')}
            className={clsx('tag transition-all', !filterTag ? 'bg-pulse/30 border-pulse/50' : '')}
          >
            All
          </button>
          {allTags.map(t => (
            <button
              key={t}
              onClick={() => setFilterTag(filterTag === t ? '' : t)}
              className={clsx('tag transition-all', filterTag === t ? 'bg-pulse/30 border-pulse/50' : '')}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <AnimatePresence>
          {filtered.map(bm => (
            <BookmarkCard key={bm.id} bm={bm} onDelete={handleDelete} />
          ))}
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="col-span-2 text-center py-16 text-shimmer/30">
            <Bookmark size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-display">No bookmarks found</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {showModal && <AddBookmarkModal onClose={() => setShowModal(false)} onAdd={addBookmark} />}
      </AnimatePresence>
    </div>
  )
}
