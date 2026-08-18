import { useState } from 'react'
import {
  Sparkles, FileText, Tag, ListTodo, Linkedin, Wand2,
  BookOpen, CreditCard, MessageSquare, ChevronDown,
  ChevronUp, Copy, Check, Loader2, RefreshCw
} from 'lucide-react'
import { aiApi } from '../../services/api'
import { motion, AnimatePresence } from 'framer-motion'

const AI_FEATURES = [
  { id: 'summarize', label: 'Summarize Note', icon: FileText, desc: 'Bullet-point summary', color: 'text-blue-500' },
  { id: 'generate-title', label: 'Generate Title', icon: Wand2, desc: 'Smart title from content', color: 'text-purple-500' },
  { id: 'generate-tags', label: 'Auto Tags', icon: Tag, desc: 'Suggest relevant tags', color: 'text-green-500' },
  { id: 'action-items', label: 'Action Items', icon: ListTodo, desc: 'Extract tasks & to-dos', color: 'text-orange-500' },
  { id: 'linkedin', label: 'LinkedIn Post', icon: Linkedin, desc: 'Convert to LinkedIn post', color: 'text-sky-500' },
  { id: 'improve', label: 'Improve Writing', icon: Wand2, desc: 'Clarity & grammar fix', color: 'text-pink-500' },
  { id: 'explain', label: 'Explain Simply', icon: BookOpen, desc: 'ELI5 explanation', color: 'text-amber-500' },
  { id: 'flashcards', label: 'Flashcards', icon: CreditCard, desc: 'Q&A study cards', color: 'text-emerald-500' },
  { id: 'chat', label: 'Chat with Note', icon: MessageSquare, desc: 'Ask anything about it', color: 'text-brand-500' }
]

function ResultView({ result, featureId, onApply }) {
  const [copied, setCopied] = useState(false)

  const copy = async (text) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!result) return null

  const renderContent = () => {
    switch (featureId) {
      case 'summarize':
        return (
          <ul className="space-y-1.5">
            {result.summary?.map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                <span className="w-4 h-4 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5 font-bold">{i + 1}</span>
                {point}
              </li>
            ))}
          </ul>
        )

      case 'generate-title':
        return (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-900 dark:text-white">"{result.title}"</p>
            <button
              onClick={() => onApply({ title: result.title })}
              className="btn-primary text-xs py-1 px-3"
            >
              Apply Title
            </button>
          </div>
        )

      case 'generate-tags':
        return (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {result.tags?.map(tag => (
                <span key={tag} className="tag-badge">#{tag}</span>
              ))}
            </div>
            <button
              onClick={() => onApply({ tags: result.tags })}
              className="btn-primary text-xs py-1 px-3"
            >
              Apply Tags
            </button>
          </div>
        )

      case 'action-items':
        return (
          <ul className="space-y-1.5">
            {result.actionItems?.length > 0
              ? result.actionItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                  <span className="w-3.5 h-3.5 border border-gray-300 dark:border-gray-600 rounded mt-0.5 flex-shrink-0" />
                  {item}
                </li>
              ))
              : <p className="text-xs text-gray-400">No action items found.</p>
            }
          </ul>
        )

      case 'linkedin':
        return (
          <div className="space-y-2">
            <p className="text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
              {result.post}
            </p>
            <button onClick={() => copy(result.post)} className="btn-secondary text-xs py-1 px-3">
              {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy Post</>}
            </button>
          </div>
        )

      case 'improve':
        return (
          <div className="space-y-2">
            <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
              {result.improvedContent}
            </p>
            <button onClick={() => copy(result.improvedContent)} className="btn-secondary text-xs py-1 px-3">
              {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
            </button>
          </div>
        )

      case 'explain':
        return (
          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
            {result.explanation}
          </p>
        )

      case 'flashcards':
        return (
          <div className="space-y-2">
            {result.flashcards?.map((card, i) => (
              <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5">
                <p className="text-xs font-medium text-gray-900 dark:text-white mb-1">Q: {card.question}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">A: {card.answer}</p>
              </div>
            ))}
          </div>
        )

      default:
        if (result.raw) return <p className="text-xs text-gray-600 dark:text-gray-400">{result.raw}</p>
        return <pre className="text-xs text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>
    }
  }

  return (
    <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700">
      {renderContent()}
    </div>
  )
}

function ChatPanel({ noteId }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const question = input.trim()
    setMessages(p => [...p, { role: 'user', text: question }])
    setInput('')
    setIsLoading(true)

    try {
      const { data } = await aiApi.chatWithNote(noteId, question)
      setMessages(p => [...p, { role: 'ai', text: data.data.answer }])
    } catch {
      setMessages(p => [...p, { role: 'ai', text: 'Sorry, I could not answer that. Please try again.' }])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-72">
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3">
        {messages.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-4">Ask me anything about this note...</p>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
              msg.role === 'user'
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-xl">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-400" />
            </div>
          </div>
        )}
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask a question..."
          className="input-base text-xs py-2 flex-1"
        />
        <button type="submit" disabled={!input.trim() || isLoading} className="btn-primary py-2 px-3 text-xs">
          Send
        </button>
      </form>
    </div>
  )
}

export default function AIPanel({ note, onApplyResult }) {
  const [activeFeature, setActiveFeature] = useState(null)
  const [results, setResults] = useState({})
  const [loadingFeature, setLoadingFeature] = useState(null)
  const [error, setError] = useState('')

  const callFeature = async (featureId) => {
    if (!note?._id) return

    // Toggle off
    if (activeFeature === featureId && featureId !== 'chat') {
      setActiveFeature(null)
      return
    }

    setActiveFeature(featureId)
    if (featureId === 'chat') return // Chat has its own UI

    // Already have result
    if (results[featureId]) return

    setLoadingFeature(featureId)
    setError('')

    try {
      const apiFn = {
        'summarize': () => aiApi.summarize(note._id),
        'generate-title': () => aiApi.generateTitle(note._id),
        'generate-tags': () => aiApi.generateTags(note._id),
        'action-items': () => aiApi.extractActionItems(note._id),
        'linkedin': () => aiApi.toLinkedIn(note._id),
        'improve': () => aiApi.improveWriting(note._id),
        'explain': () => aiApi.explainSimply(note._id),
        'flashcards': () => aiApi.generateFlashcards(note._id)
      }[featureId]

      if (!apiFn) return
      const { data } = await apiFn()
      setResults(p => ({ ...p, [featureId]: data.data }))
    } catch (err) {
      setError(err.response?.data?.message || 'AI request failed. Check your API key.')
    } finally {
      setLoadingFeature(null)
    }
  }

  const regenerate = async (e, featureId) => {
    e.stopPropagation()
    setResults(p => { const n = { ...p }; delete n[featureId]; return n })
    await callFeature(featureId)
  }

  return (
    <div className="w-80 h-full flex flex-col bg-white dark:bg-gray-900 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">AI Assistant</h3>
            <p className="text-[10px] text-gray-400">Powered by GPT-3.5</p>
          </div>
        </div>
      </div>

      {/* Features list */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-3 space-y-1">
          {error && (
            <div className="px-3 py-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-600 dark:text-red-400 mb-2">
              {error}
            </div>
          )}

          {AI_FEATURES.map((feature) => {
            const isActive = activeFeature === feature.id
            const isLoading = loadingFeature === feature.id
            const hasResult = !!results[feature.id]

            return (
              <div key={feature.id}>
                <button
                  onClick={() => callFeature(feature.id)}
                  className={`ai-feature-btn ${isActive ? 'bg-gray-50 dark:bg-gray-800/60' : ''}`}
                >
                  <div className={`w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform ${isActive ? 'bg-brand-50 dark:bg-brand-900/20' : ''}`}>
                    {isLoading
                      ? <Loader2 className="w-3.5 h-3.5 text-gray-400 animate-spin" />
                      : <feature.icon className={`w-3.5 h-3.5 ${feature.color}`} />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-800 dark:text-gray-200">{feature.label}</p>
                    <p className="text-[10px] text-gray-400">{feature.desc}</p>
                  </div>
                  {hasResult && !isLoading && (
                    <button
                      onClick={(e) => regenerate(e, feature.id)}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Regenerate"
                    >
                      <RefreshCw className="w-3 h-3 text-gray-400" />
                    </button>
                  )}
                  {isActive
                    ? <ChevronUp className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    : <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  }
                </button>

                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden px-1"
                    >
                      {feature.id === 'chat'
                        ? <div className="mt-2 mb-1"><ChatPanel noteId={note?._id} /></div>
                        : isLoading
                          ? (
                            <div className="flex items-center gap-2 p-3 mt-2">
                              <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                              <span className="text-xs text-gray-400">Thinking...</span>
                            </div>
                          )
                          : (
                            <ResultView
                              result={results[feature.id]}
                              featureId={feature.id}
                              onApply={onApplyResult}
                            />
                          )
                      }
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
