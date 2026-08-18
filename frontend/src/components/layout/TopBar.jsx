import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Menu, Search, Plus, Sun, Moon, Monitor, LogOut, User, LayoutGrid, List } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useNotesStore } from '../../store/notesStore'
import { useDebounce } from '../../hooks/useDebounce'
import { useEffect } from 'react'

export default function TopBar({ onToggleSidebar }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout, updatePreferences } = useAuthStore()
  const { createNote, setSearchQuery, searchQuery, viewMode, setViewMode } = useNotesStore()
  const [search, setSearch] = useState('')
  const [showUserMenu, setShowUserMenu] = useState(false)
  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => {
    setSearchQuery(debouncedSearch)
  }, [debouncedSearch, setSearchQuery])

  const handleCreateNote = async () => {
    const note = await createNote()
    navigate(`/notes/${note._id}`)
  }

  const handleTheme = (theme) => {
    updatePreferences({ ...user.preferences, theme })
    setShowUserMenu(false)
  }

  const getPageTitle = () => {
    if (location.pathname === '/dashboard') return 'Dashboard'
    if (location.pathname.startsWith('/notes/')) return 'Editor'
    return 'Notes'
  }

  return (
    <header className="h-14 flex-shrink-0 flex items-center gap-3 px-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
      {/* Left */}
      <button onClick={onToggleSidebar} className="btn-ghost p-2">
        <Menu className="w-4 h-4" />
      </button>

      <h1 className="text-base font-semibold text-gray-900 dark:text-white hidden sm:block">
        {getPageTitle()}
      </h1>

      {/* Search */}
      <div className="flex-1 max-w-md mx-auto">
        {location.pathname === '/notes' && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-base pl-9 py-1.5 text-sm"
            />
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-1.5">
        {/* View toggle (notes page only) */}
        {location.pathname === '/notes' && (
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-brand-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-brand-600' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* New note */}
        <button onClick={handleCreateNote} className="btn-primary py-1.5 px-3 text-xs">
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Note</span>
        </button>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(p => !p)}
            className="w-8 h-8 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center hover:ring-2 hover:ring-brand-400 transition-all"
          >
            <span className="text-brand-700 dark:text-brand-400 text-xs font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </span>
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-10 z-20 w-52 card shadow-lg py-1 animate-scale-in">
                <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                </div>

                <div className="py-1">
                  <p className="px-3 py-1 text-xs text-gray-400 font-semibold uppercase tracking-wider">Theme</p>
                  {[
                    { label: 'Light', icon: Sun, value: 'light' },
                    { label: 'Dark', icon: Moon, value: 'dark' },
                    { label: 'System', icon: Monitor, value: 'system' }
                  ].map(({ label, icon: Icon, value }) => (
                    <button
                      key={value}
                      onClick={() => handleTheme(value)}
                      className={`flex items-center gap-2 w-full px-3 py-1.5 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 ${user?.preferences?.theme === value ? 'text-brand-600 dark:text-brand-400' : 'text-gray-700 dark:text-gray-300'}`}
                    >
                      <Icon className="w-4 h-4" />
                      {label}
                    </button>
                  ))}
                </div>

                <div className="border-t border-gray-100 dark:border-gray-800 pt-1">
                  <button
                    onClick={() => { logout(); navigate('/login') }}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
