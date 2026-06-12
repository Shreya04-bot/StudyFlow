import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store'
import { filesApi } from '@/utils/api'
import { useDropzone } from 'react-dropzone'
import { Trash2, Download, FolderOpen, FileText, Image, File, Upload, X, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const FILE_ICONS = {
  pdf: { icon: FileText, color: '#FB7185' },
  image: { icon: Image, color: '#22D3EE' },
  text: { icon: FileText, color: '#A78BFA' },
  doc: { icon: FileText, color: '#60A5FA' },
  ppt: { icon: File, color: '#FBBF24' },
  excel: { icon: File, color: '#34D399' },
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function FileCard({ file, onDelete }) {
  const { subjects } = useStore()
  const subject = subjects.find(s => s.id === file.subject_id)
  const { icon: Icon, color } = FILE_ICONS[file.file_type] || { icon: File, color: '#8B5CF6' }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass glow-border rounded-xl p-4 group flex items-center gap-4"
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}20`, border: `1px solid ${color}40` }}
      >
        <Icon size={20} style={{ color }} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-display font-medium text-frost text-sm truncate">{file.original_name}</div>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xs text-shimmer/40 font-mono">{formatSize(file.file_size)}</span>
          {subject && (
            <span
              className="text-xs font-display px-1.5 py-0.5 rounded border"
              style={{ color: subject.color, borderColor: `${subject.color}40`, background: `${subject.color}15` }}
            >
              {subject.icon} {subject.name}
            </span>
          )}
          <span className="text-xs text-shimmer/30">
            {new Date(file.created_at).toLocaleDateString()}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <a
          href={filesApi.getDownloadUrl(file.id)}
          download={file.original_name}
          className="p-2 rounded-lg text-shimmer/40 hover:text-shimmer hover:bg-aurora transition-all"
        >
          <Download size={14} />
        </a>
        <button
          onClick={() => onDelete(file.id)}
          className="p-2 rounded-lg text-rose/40 hover:text-rose hover:bg-rose/10 transition-all"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </motion.div>
  )
}

function UploadZone({ onUploaded }) {
  const { subjects } = useStore()
  const [selectedSubject, setSelectedSubject] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState([])

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return
    setUploading(true)
    const results = []
    for (const file of acceptedFiles) {
      setUploadProgress(prev => [...prev, { name: file.name, status: 'uploading' }])
      try {
        const formData = new FormData()
        formData.append('file', file)
        if (selectedSubject) formData.append('subject_id', selectedSubject)
        const result = await filesApi.upload(formData)
        results.push(result)
        setUploadProgress(prev => prev.map(p => p.name === file.name ? { ...p, status: 'done' } : p))
      } catch (e) {
        setUploadProgress(prev => prev.map(p => p.name === file.name ? { ...p, status: 'error' } : p))
      }
    }
    results.forEach(r => onUploaded(r))
    setTimeout(() => setUploadProgress([]), 2000)
    setUploading(false)
    toast.success(`${results.length} file(s) uploaded!`, { style: { background: '#1e1040', border: '1px solid #8B5CF655', color: '#DDD6FE' } })
  }, [selectedSubject, onUploaded])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': [], 'image/*': [], 'text/plain': [],
      'application/msword': [],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': [],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [],
    }
  })

  return (
    <div className="glass glow-border rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="label">Upload Materials</div>
        <select className="input-field w-44 py-1.5 text-sm" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
          <option value="">No subject</option>
          {subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
        </select>
      </div>

      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-300',
          isDragActive
            ? 'border-pulse bg-pulse/10 shadow-glow-md'
            : 'border-pulse/20 hover:border-pulse/50 hover:bg-aurora/30'
        )}
      >
        <input {...getInputProps()} />
        <motion.div
          animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <Upload size={32} className={clsx('mx-auto mb-3', isDragActive ? 'text-pulse' : 'text-shimmer/30')} />
          <p className="font-display text-shimmer/70 text-sm">
            {isDragActive ? 'Drop files here!' : 'Drag & drop files here'}
          </p>
          <p className="text-xs text-shimmer/30 mt-1">PDF, Images, Word, PPT, Excel — Max 50MB</p>
        </motion.div>
      </div>

      {uploadProgress.length > 0 && (
        <div className="space-y-2">
          {uploadProgress.map((p, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              <div className={clsx(
                'w-2 h-2 rounded-full',
                p.status === 'done' ? 'bg-mint' : p.status === 'error' ? 'bg-rose' : 'bg-pulse animate-pulse'
              )} />
              <span className="text-shimmer/70 truncate">{p.name}</span>
              <span className={clsx('ml-auto text-xs font-mono',
                p.status === 'done' ? 'text-mint' : p.status === 'error' ? 'text-rose' : 'text-pulse'
              )}>
                {p.status === 'done' ? '✓' : p.status === 'error' ? '✗' : '...'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function FilesPage() {
  const { files, setFiles, addFile, removeFile, subjects } = useStore()
  const [filterSubject, setFilterSubject] = useState('')

  useEffect(() => {
    filesApi.getAll().then(setFiles).catch(console.error)
  }, [])

  const handleDelete = async (id) => {
    try {
      await filesApi.delete(id)
      removeFile(id)
      toast.success('File deleted')
    } catch (e) {
      toast.error('Failed to delete file')
    }
  }

  const filtered = filterSubject ? files.filter(f => f.subject_id === filterSubject) : files

  const stats = {
    total: files.length,
    totalSize: files.reduce((a, f) => a + f.file_size, 0),
    byType: files.reduce((acc, f) => { acc[f.file_type] = (acc[f.file_type] || 0) + 1; return acc }, {})
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="label mb-1">Material Vault</div>
          <div className="font-display font-bold text-2xl text-frost">{files.length} Files</div>
        </div>
        <div className="flex items-center gap-2 text-xs text-shimmer/40">
          <span className="font-mono">{formatSize(stats.totalSize)} total</span>
        </div>
      </div>

      {/* Type breakdown */}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(stats.byType).map(([type, count]) => {
            const { color } = FILE_ICONS[type] || { color: '#8B5CF6' }
            return (
              <div key={type} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-display" style={{ borderColor: `${color}30`, background: `${color}10`, color }}>
                {count} {type}
              </div>
            )
          })}
        </div>
      )}

      <UploadZone onUploaded={addFile} />

      {files.length > 0 && (
        <div className="flex items-center gap-3">
          <div className="label">Filter:</div>
          <select className="input-field w-44 py-1.5 text-sm" value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}>
            <option value="">All subjects</option>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
          </select>
        </div>
      )}

      <div className="space-y-2">
        <AnimatePresence>
          {filtered.map(file => (
            <FileCard key={file.id} file={file} onDelete={handleDelete} />
          ))}
        </AnimatePresence>

        {filtered.length === 0 && files.length === 0 && (
          <div className="text-center py-16 text-shimmer/30">
            <FolderOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p className="font-display">No files yet</p>
            <p className="text-sm mt-1">Upload your study materials above</p>
          </div>
        )}
      </div>
    </div>
  )
}
