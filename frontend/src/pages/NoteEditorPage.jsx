import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pin, Archive, Share2, Trash2, Tag, Folder, Sparkles, ChevronRight, Clock, FileText } from 'lucide-react'
import { useNotesStore } from '../store/notesStore'
import { notesApi } from '../services/api'
import { useAutoSave } from '../hooks/useAutoSave'
import RichEditor from '../components/notes/RichEditor'
import AIPanel from '../components/ai/AIPanel'
import { motion } from 'framer-motion'

export default function NoteEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { updateNote, deleteNote, folders } = useNotesStore()

  const [note, setNote] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [aiPanelOpen, setAiPanelOpen] = useState(true)
  const [tagInput, setTagInput] = useState('')
  const [shareData, setShareData] = useState(null)
  const { save, saveStatus } = useAutoSave(id)

  // Load note
  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true)
        const { data } = await notesApi.getOne(id)
        setNote(data.data)
      } catch {
        navigate('/notes')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [id])

  const handleContentChange = useCallback((content) => {
    setNote(p => p ? { ...p, content } : p)
    save({ content })
  }, [save])

  const handleTitleChange = (e) => {
    const title = e.target.value
    setNote(p => p ? { ...p, title } : p)
    save({ title })
  }

  const handleAddTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault()
      const newTag = tagInput.trim().toLowerCase()
      if (note.tags.includes(newTag)) return
      const tags = [...note.tags, newTag]
      setNote(p => ({ ...p, tags }))
      save({ tags })
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag) => {
    const tags = note.tags.filter(t => t !== tag)
    setNote(p => ({ ...p, tags }))
    save({ tags })
  }

  const handleTogglePin = async () => {
    const updated = await updateNote(id, { isPinned: !note.isPinned })
    setNote(updated)
  }

  const handleToggleArchive = async () => {
    await updateNote(id, { isArchived: !note.isArchived })
    navigate('/notes')
  }

  const handleDelete = async () => {
    if (confirm('Delete this note?')) {
      await deleteNote(id)
      navigate('/notes')
    }
  }

  const handleShare = async () => {
    const { data } = await notesApi.toggleShare(id)
    setShareData(data.data)
    setNote(p => ({ ...p, ...data.data }))
    if (data.data.isPublic) {
      const url = `${window.location.origin}/shared/${data.data.shareToken}`
      await navigator.clipboard.writeText(url)
      alert('Share link copied to clipboard!')
    }
  }

  const handleFolderChange = (e) => {
    const folderId = e.target.value || null
    setNote(p => ({ ...p, folderId }))
    save({ folderId })
  }

  // Called by AI panel to apply AI results (e.g. set title/tags)
  const applyAiResult = (updates) => {
    setNote(p => ({ ...p, ...updates }))
    if (updates.title || updates.tags) {
      save(updates)
    }
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!note) return null

  return (
    <div className="h-full flex overflow-hidden">
      {/* Editor area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Editor toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/notes')} className="btn-ghost py-1.5 px-2">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Back</span>
            </button>

            {/* Save status */}
            <div className="flex items-center gap-1.5 text-xs">
              {saveStatus === 'saving' && (
                <span className="text-amber-500 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                  Saving...
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="text-green-500 flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                  Saved
                </span>
              )}
              {saveStatus === 'error' && (
                <span className="text-red-500">Save failed</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Word count */}
            <span className="text-xs text-gray-400 mr-2 hidden sm:block">
              {note.wordCount || 0} words · {note.readTime || 0} min read
            </span>

            <button onClick={handleTogglePin} className={`btn-ghost py-1.5 px-2 ${note.isPinned ? 'text-brand-500' : ''}`} title="Pin">
              <Pin className={`w-4 h-4 ${note.isPinned ? 'fill-current' : ''}`} />
            </button>
            <button onClick={handleShare} className={`btn-ghost py-1.5 px-2 ${note.isPublic ? 'text-green-500' : ''}`} title="Share">
              <Share2 className="w-4 h-4" />
            </button>
            <button onClick={handleToggleArchive} className="btn-ghost py-1.5 px-2" title="Archive">
              <Archive className="w-4 h-4" />
            </button>
            <button onClick={handleDelete} className="btn-ghost py-1.5 px-2 hover:text-red-500" title="Delete">
              <Trash2 className="w-4 h-4" />
            </button>

            {/* Toggle AI panel */}
            <button
              onClick={() => setAiPanelOpen(p => !p)}
              className={`btn-ghost py-1.5 px-2 ml-1 ${aiPanelOpen ? 'text-brand-500 bg-brand-50 dark:bg-brand-900/20' : ''}`}
            >
              <Sparkles className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">AI</span>
            </button>
          </div>
        </div>

        {/* Note metadata row */}
        <div className="flex items-center gap-4 px-6 py-2 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-wrap">
          {/* Folder selector */}
          <div className="flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5 text-gray-400" />
            <select
              value={note.folderId?._id || note.folderId || ''}
              onChange={handleFolderChange}
              className="text-xs text-gray-600 dark:text-gray-400 bg-transparent border-none outline-none cursor-pointer"
            >
              <option value="">No folder</option>
              {folders.map(f => (
                <option key={f._id} value={f._id}>{f.name}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-1.5 flex-wrap flex-1">
            <Tag className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            {note.tags?.map(tag => (
              <span
                key={tag}
                className="tag-badge cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600"
                onClick={() => handleRemoveTag(tag)}
              >
                #{tag} ×
              </span>
            ))}
            <input
              type="text"
              placeholder="Add tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              className="text-xs bg-transparent outline-none text-gray-500 dark:text-gray-400 placeholder-gray-300 dark:placeholder-gray-700 w-20"
            />
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-gray-900">
          <div className="max-w-3xl mx-auto px-6 py-8">
            {/* Title */}
            <input
              type="text"
              value={note.title}
              onChange={handleTitleChange}
              placeholder="Untitled Note"
              className="w-full text-3xl font-bold text-gray-900 dark:text-white bg-transparent outline-none mb-6 placeholder-gray-300 dark:placeholder-gray-700"
            />

            {/* Rich text editor */}
            <RichEditor
              content={note.content}
              onChange={handleContentChange}
            />
          </div>
        </div>
      </div>

      {/* AI Panel */}
      {aiPanelOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="flex-shrink-0 border-l border-gray-200 dark:border-gray-800 overflow-hidden"
        >
          <AIPanel note={note} onApplyResult={applyAiResult} />
        </motion.div>
      )}
    </div>
  )
}
