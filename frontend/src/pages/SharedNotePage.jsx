import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Sparkles, FileText, Clock } from 'lucide-react'
import { notesApi } from '../services/api'
import { format } from 'date-fns'

export default function SharedNotePage() {
  const { token } = useParams()
  const [note, setNote] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    notesApi.getShared(token)
      .then(({ data }) => setNote(data.data))
      .catch(() => setError('This shared note is not available or has been removed.'))
      .finally(() => setIsLoading(false))
  }, [token])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center p-4 text-center">
        <FileText className="w-12 h-12 text-gray-300 mb-4" />
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Note Not Found</h1>
        <p className="text-gray-500 mb-6">{error}</p>
        <Link to="/" className="btn-primary">Go to NoteAI</Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Minimal header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-gray-900 dark:text-white text-sm">NoteAI</span>
        </Link>
        <Link to="/signup" className="btn-primary text-xs py-1.5">
          Try NoteAI Free
        </Link>
      </header>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Meta */}
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
          <Clock className="w-3.5 h-3.5" />
          <span>Shared on {format(new Date(note.createdAt), 'MMMM d, yyyy')}</span>
          {note.tags?.length > 0 && (
            <>
              <span>·</span>
              {note.tags.map(t => <span key={t} className="tag-badge">#{t}</span>)}
            </>
          )}
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          {note.title || 'Untitled Note'}
        </h1>

        {/* Content */}
        <div
          className="prose prose-gray dark:prose-invert max-w-none tiptap-editor"
          dangerouslySetInnerHTML={{ __html: note.content }}
        />

        {/* CTA */}
        <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800 text-center">
          <p className="text-sm text-gray-500 mb-3">Created with NoteAI — AI-powered notes</p>
          <Link to="/signup" className="btn-primary">
            <Sparkles className="w-4 h-4" />
            Start taking AI-powered notes
          </Link>
        </div>
      </div>
    </div>
  )
}
