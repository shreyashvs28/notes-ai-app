import { useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, FileText } from 'lucide-react'
import { useNotesStore } from '../store/notesStore'
import { useDebounce } from '../hooks/useDebounce'
import NoteCard from '../components/notes/NoteCard'
import NoteListItem from '../components/notes/NoteListItem'
import { motion, AnimatePresence } from 'framer-motion'

export default function NotesPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    notes, isLoading, fetchNotes, createNote,
    viewMode, activeFolder, activeTags, searchQuery, pagination
  } = useNotesStore()

  const debouncedSearch = useDebounce(searchQuery, 400)

  const pinned = searchParams.get('pinned')
  const archived = searchParams.get('archived')

  const load = useCallback(() => {
    fetchNotes({
      pinned: pinned || undefined,
      archived: archived || undefined
    })
  }, [fetchNotes, activeFolder, activeTags, debouncedSearch, pinned, archived])

  useEffect(() => { load() }, [load])

  const handleCreateNote = async () => {
    const note = await createNote()
    navigate(`/notes/${note._id}`)
  }

  const handleNoteClick = (note) => navigate(`/notes/${note._id}`)

  const isEmpty = !isLoading && notes.length === 0

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {archived ? 'Archived' : pinned ? 'Pinned' : activeFolder ? 'Folder Notes' : 'All Notes'}
            </h2>
            {!isLoading && (
              <p className="text-sm text-gray-400 mt-0.5">{pagination.total} note{pagination.total !== 1 ? 's' : ''}</p>
            )}
          </div>
          <button onClick={handleCreateNote} className="btn-primary">
            <Plus className="w-4 h-4" />
            New Note
          </button>
        </div>

        {/* Active tag filters */}
        {activeTags.length > 0 && (
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs text-gray-400">Filtered by:</span>
            {activeTags.map(tag => (
              <span key={tag} className="tag-badge"># {tag}</span>
            ))}
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4' : 'space-y-2'}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`skeleton ${viewMode === 'grid' ? 'h-48 rounded-xl' : 'h-16 rounded-lg'}`} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {isEmpty && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">No notes found</h3>
            <p className="text-sm text-gray-400 mb-6 text-center max-w-sm">
              {searchQuery ? `No results for "${searchQuery}"` : 'Create your first note to get started.'}
            </p>
            {!searchQuery && (
              <button onClick={handleCreateNote} className="btn-primary">
                <Plus className="w-4 h-4" />
                Create your first note
              </button>
            )}
          </motion.div>
        )}

        {/* Notes grid */}
        {!isLoading && notes.length > 0 && viewMode === 'grid' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <AnimatePresence mode="popLayout">
              {notes.map((note, i) => (
                <motion.div
                  key={note._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <NoteCard note={note} onClick={() => handleNoteClick(note)} onRefresh={load} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Notes list */}
        {!isLoading && notes.length > 0 && viewMode === 'list' && (
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {notes.map((note, i) => (
                <motion.div
                  key={note._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.02 }}
                >
                  <NoteListItem note={note} onClick={() => handleNoteClick(note)} onRefresh={load} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
