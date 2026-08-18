import { Pin, Trash2, Archive, Folder } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useNotesStore } from '../../store/notesStore'

export default function NoteListItem({ note, onClick, onRefresh }) {
  const { updateNote, deleteNote } = useNotesStore()

  return (
    <div
      onClick={onClick}
      className="card px-4 py-3 flex items-center gap-4 hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          {note.isPinned && <Pin className="w-3 h-3 text-brand-400 fill-current flex-shrink-0" />}
          <h3 className="font-medium text-gray-900 dark:text-white text-sm truncate">
            {note.title || 'Untitled Note'}
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs text-gray-400 truncate max-w-xs">
            {note.contentText?.slice(0, 80) || 'No content'}
          </p>
          {note.tags?.slice(0, 2).map(tag => (
            <span key={tag} className="tag-badge hidden sm:inline-flex">#{tag}</span>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        {note.folderId && (
          <span className="flex items-center gap-1 text-xs text-gray-400 hidden md:flex">
            <Folder className="w-3 h-3" style={{ color: note.folderId.color }} />
            {note.folderId.name}
          </span>
        )}
        <span className="text-xs text-gray-400 hidden sm:block whitespace-nowrap">
          {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
        </span>

        {/* Quick actions - visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); updateNote(note._id, { isPinned: !note.isPinned }).then(onRefresh) }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'text-brand-500 fill-current' : 'text-gray-400'}`} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); updateNote(note._id, { isArchived: !note.isArchived }).then(onRefresh) }}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
          >
            <Archive className="w-3.5 h-3.5 text-gray-400" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); deleteNote(note._id).then(onRefresh) }}
            className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
          >
            <Trash2 className="w-3.5 h-3.5 text-gray-400 hover:text-red-500" />
          </button>
        </div>
      </div>
    </div>
  )
}
