import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Plus, Folder, Tag,
  Archive, Pin, ChevronDown, ChevronRight, Trash2,
  FolderPlus, Sparkles, X
} from 'lucide-react'
import { useNotesStore } from '../../store/notesStore'
import { useAuthStore } from '../../store/authStore'
import { motion, AnimatePresence } from 'framer-motion'

export default function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { folders, tags, activeFolder, activeTags, setActiveFolder, setActiveTags, createFolder, deleteFolder } = useNotesStore()
  const { user } = useAuthStore()
  const [foldersExpanded, setFoldersExpanded] = useState(true)
  const [tagsExpanded, setTagsExpanded] = useState(true)
  const [newFolderName, setNewFolderName] = useState('')
  const [showNewFolder, setShowNewFolder] = useState(false)

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: FileText, label: 'All Notes', action: () => { setActiveFolder(null); navigate('/notes') } },
    { icon: Pin, label: 'Pinned', action: () => navigate('/notes?pinned=true') },
    { icon: Archive, label: 'Archived', action: () => navigate('/notes?archived=true') }
  ]

  const handleCreateFolder = async (e) => {
    e.preventDefault()
    if (!newFolderName.trim()) return
    await createFolder({ name: newFolderName.trim() })
    setNewFolderName('')
    setShowNewFolder(false)
  }

  const handleFolderClick = (folderId) => {
    setActiveFolder(folderId)
    navigate('/notes')
  }

  const handleTagClick = (tag) => {
    const newTags = activeTags.includes(tag)
      ? activeTags.filter(t => t !== tag)
      : [...activeTags, tag]
    setActiveTags(newTags)
    navigate('/notes')
  }

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/40 z-20"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: isOpen ? 260 : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.2, ease: 'easeInOut' }}
        className="relative z-30 flex-shrink-0 overflow-hidden border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
      >
        <div className="w-[260px] h-full flex flex-col overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-gray-900 dark:text-white text-base">NoteAI</span>
            </div>
            <button onClick={onClose} className="lg:hidden p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* User info */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center">
                <span className="text-brand-700 dark:text-brand-400 text-xs font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Nav items */}
          <nav className="px-3 py-3 space-y-0.5">
            {navItems.map((item) => {
              const isActive = item.path ? location.pathname === item.path : false
              return (
                <button
                  key={item.label}
                  onClick={item.action || (() => navigate(item.path))}
                  className={`sidebar-item w-full ${isActive ? 'active' : ''}`}
                >
                  <item.icon className="w-4 h-4 flex-shrink-0" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Folders section */}
          <div className="px-3 py-2">
            <div
              className="flex items-center justify-between px-2 py-1.5 mb-1 cursor-pointer"
              onClick={() => setFoldersExpanded(p => !p)}
            >
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Folders</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => { e.stopPropagation(); setShowNewFolder(true) }}
                  className="p-0.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                >
                  <Plus className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" />
                </button>
                {foldersExpanded ? <ChevronDown className="w-3.5 h-3.5 text-gray-400" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
              </div>
            </div>

            <AnimatePresence>
              {foldersExpanded && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden space-y-0.5">
                  {showNewFolder && (
                    <form onSubmit={handleCreateFolder} className="mb-1">
                      <input
                        autoFocus
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        onBlur={() => { setShowNewFolder(false); setNewFolderName('') }}
                        placeholder="Folder name..."
                        className="input-base text-xs py-1.5"
                      />
                    </form>
                  )}

                  {folders.map(folder => (
                    <div
                      key={folder._id}
                      className={`sidebar-item group ${activeFolder === folder._id ? 'active' : ''}`}
                      onClick={() => handleFolderClick(folder._id)}
                    >
                      <Folder className="w-4 h-4 flex-shrink-0" style={{ color: folder.color }} />
                      <span className="flex-1 truncate">{folder.name}</span>
                      <span className="text-xs text-gray-400">{folder.noteCount || 0}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteFolder(folder._id) }}
                        className="hidden group-hover:block p-0.5 hover:text-red-500"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                  {folders.length === 0 && (
                    <p className="text-xs text-gray-400 px-2 py-1">No folders yet</p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Tags section */}
          <div className="px-3 py-2 flex-1">
            <div
              className="flex items-center justify-between px-2 py-1.5 mb-1 cursor-pointer"
              onClick={() => setTagsExpanded(p => !p)}
            >
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Tags</span>
              {tagsExpanded ? <ChevronDown className="w-3.5 h-3.5 text-gray-400" /> : <ChevronRight className="w-3.5 h-3.5 text-gray-400" />}
            </div>

            <AnimatePresence>
              {tagsExpanded && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {tags.slice(0, 20).map(({ _id: tag, count }) => (
                      <button
                        key={tag}
                        onClick={() => handleTagClick(tag)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-all ${
                          activeTags.includes(tag)
                            ? 'bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-400'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Tag className="w-2.5 h-2.5" />
                        {tag}
                        <span className="text-gray-400 dark:text-gray-600">{count}</span>
                      </button>
                    ))}
                    {tags.length === 0 && <p className="text-xs text-gray-400 px-1 py-1">No tags yet</p>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.aside>
    </>
  )
}
