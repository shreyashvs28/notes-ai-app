import { useEffect, useRef, useState } from 'react'
import { useNotesStore } from '../store/notesStore'

export function useAutoSave(noteId, delay = 1500) {
  const updateNote = useNotesStore(s => s.updateNote)
  const [saveStatus, setSaveStatus] = useState('saved') // 'saving' | 'saved' | 'error'
  const pendingRef = useRef(null)
  const queueRef = useRef({})

  const save = (updates) => {
    Object.assign(queueRef.current, updates)
    setSaveStatus('saving')

    if (pendingRef.current) clearTimeout(pendingRef.current)
    pendingRef.current = setTimeout(async () => {
      if (!noteId || Object.keys(queueRef.current).length === 0) return
      try {
        await updateNote(noteId, { ...queueRef.current })
        queueRef.current = {}
        setSaveStatus('saved')
      } catch {
        setSaveStatus('error')
      }
    }, delay)
  }

  useEffect(() => {
    return () => {
      if (pendingRef.current) clearTimeout(pendingRef.current)
    }
  }, [noteId])

  return { save, saveStatus }
}
