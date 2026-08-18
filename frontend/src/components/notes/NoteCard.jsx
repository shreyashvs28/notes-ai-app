import { useState } from 'react'
import { Pin, Trash2, Archive, MoreVertical, Tag, Folder } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useNotesStore } from '../../store/notesStore'

const COLOR_MAP = {
  default: '',
  yellow: 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800',
  blue: 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800',
  green: 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800',
  purple: 'bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800',
  pink: 'bg-pink-50 dark:bg-pink-900/10 border-pink-200 dark:border-pink-800',
}

export default function NoteCard({ note, onClick, onRefresh }) {
  const [showMenu, setShowMenu] = useState(false)
  const { updateNote, deleteNote } = useNotesStore()

  const preview = note.contentText
    ? note.contentText.slice(0, 150) + (note.contentText.length > 150 ? '...' : '')
    : 'No content'

  const handleAction = async (e, action) => {
    e.stopPropagation()
    setShowMenu(false)
    await action()
    onRefresh?.()
  }

  return (
    <div
      onClick={onClick}
      className={`note-card card p-4 flex flex-col gap-3 min-h-[160px] relative ${COLOR_MAP[note.color] || ''}`}
    >
      {/* Pin indicator */}
      {note.isPinned && (
        <Pin className="absolute top-3 right-3 w-3.5 h-3.5 text-brand-400 fill-current" />
      )}

      {/* Title */}
      <h3 className="font-semibold text-gray-900 dark:text-white text-sm leading-snug pr-5 line-clamp-2">
        {note.title || 'Untitled Note'}
      </h3>

      {/* Preview */}
      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed flex-1 line-clamp-3">
        {preview}
      </p>

      {/* Tags */}
      {note.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {note.tags.slice(0, 3).map(tag => (
            <span key={tag} className="tag-badge">#{tag}</span>
          ))}
          {note.tags.length > 3 && (
            <span className="tag-badge">+{note.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {note.folderId && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Folder className="w-3 h-3" style={{ color: note.folderId.color }} />
              {note.folderId.name}
            </span>
          )}
          <span className="text-xs text-gray-400">
            {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
          </span>
        </div>

        {/* Actions menu */}
        <div className="relative" onClick={e => e.stopPropagation()}>
          <button
            onClick={(e) => { e.stopPropagation(); setShowMenu(p => !p) }}
            className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <MoreVertical className="w-3.5 h-3.5 text-gray-400" />
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 bottom-6 z-20 w-44 card shadow-lg py-1 animate-scale-in">
                <button
                  onClick={(e) => handleAction(e, () => updateNote(note._id, { isPinned: !note.isPinned }))}
                  className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <Pin className="w-3.5 h-3.5" />
                  {note.isPinned ? 'Unpin' : 'Pin note'}
                </button>
                <button
                  onClick={(e) => handleAction(e, () => updateNote(note._id, { isArchived: !note.isArchived }))}
                  className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <Archive className="w-3.5 h-3.5" />
                  {note.isArchived ? 'Unarchive' : 'Archive'}
                </button>
                <button
                  onClick={(e) => handleAction(e, () => deleteNote(note._id))}
                  className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
