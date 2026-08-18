import { create } from 'zustand'
import { notesApi, foldersApi } from '../services/api'

export const useNotesStore = create((set, get) => ({
  notes: [],
  folders: [],
  tags: [],
  activeNote: null,
  activeFolder: null,
  activeTags: [],
  searchQuery: '',
  isLoading: false,
  pagination: { page: 1, total: 0, pages: 1 },
  viewMode: 'grid', // 'grid' | 'list'

  // ─── Notes ──────────────────────────────
  fetchNotes: async (params = {}) => {
    set({ isLoading: true })
    try {
      const query = {
        page: 1,
        limit: 24,
        ...params,
        folderId: get().activeFolder,
        tags: get().activeTags.join(','),
        search: get().searchQuery || undefined
      }
      // Remove undefined/empty
      Object.keys(query).forEach(k => (query[k] === undefined || query[k] === '') && delete query[k])

      const { data } = await notesApi.getAll(query)
      set({ notes: data.data, pagination: data.pagination, isLoading: false })
    } catch (err) {
      set({ isLoading: false })
      throw err
    }
  },

  createNote: async (noteData = {}) => {
    const { data } = await notesApi.create({
      folderId: get().activeFolder || null,
      ...noteData
    })
    set(state => ({ notes: [data.data, ...state.notes] }))
    return data.data
  },

  updateNote: async (id, updates) => {
    const { data } = await notesApi.update(id, updates)
    set(state => ({
      notes: state.notes.map(n => n._id === id ? data.data : n),
      activeNote: state.activeNote?._id === id ? data.data : state.activeNote
    }))
    return data.data
  },

  deleteNote: async (id) => {
    await notesApi.delete(id)
    set(state => ({
      notes: state.notes.filter(n => n._id !== id),
      activeNote: state.activeNote?._id === id ? null : state.activeNote
    }))
  },

  setActiveNote: (note) => set({ activeNote: note }),

  // ─── Folders ──────────────────────────────
  fetchFolders: async () => {
    const { data } = await foldersApi.getAll()
    set({ folders: data.data })
  },

  createFolder: async (folderData) => {
    const { data } = await foldersApi.create(folderData)
    set(state => ({ folders: [...state.folders, data.data] }))
    return data.data
  },

  deleteFolder: async (id) => {
    await foldersApi.delete(id)
    set(state => ({
      folders: state.folders.filter(f => f._id !== id),
      activeFolder: state.activeFolder === id ? null : state.activeFolder
    }))
  },

  // ─── Filters ──────────────────────────────
  setActiveFolder: (folderId) => {
    set({ activeFolder: folderId, activeTags: [], searchQuery: '' })
  },

  setActiveTags: (tags) => set({ activeTags: tags }),

  setSearchQuery: (q) => set({ searchQuery: q }),

  setViewMode: (mode) => set({ viewMode: mode }),

  // ─── Tags ──────────────────────────────
  fetchTags: async () => {
    const { data } = await notesApi.getAllTags()
    set({ tags: data.data })
  }
}))
