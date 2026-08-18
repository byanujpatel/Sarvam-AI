import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { VocabNote } from '../hooks/useDataChannel'

interface NotesPanelProps {
  notes: VocabNote[]
}

export function NotesPanel({ notes }: NotesPanelProps) {
  const [filter, setFilter] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filteredNotes = useMemo(() => {
    if (!filter.trim()) return notes
    const q = filter.toLowerCase()
    return notes.filter(
      (n) =>
        n.english.toLowerCase().includes(q) || n.hindi.toLowerCase().includes(q)
    )
  }, [notes, filter])

  const copyToClipboard = (note: VocabNote) => {
    navigator.clipboard.writeText(`${note.english} — ${note.hindi}`)
    setCopiedId(note.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="flex flex-col h-full bg-gray-900/60 backdrop-blur-md rounded-2xl border border-gray-800/80 p-5 shadow-xl">
      {/* Panel Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-base">
            📝
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase">
              Vocab Notes
            </h2>
            <p className="text-xs text-gray-400">Live vocabulary from lesson</p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-950/80 text-indigo-300 border border-indigo-700/50">
          {notes.length} {notes.length === 1 ? 'word' : 'words'}
        </span>
      </div>

      {/* Optional Search / Filter */}
      {notes.length > 2 && (
        <div className="mt-3">
          <input
            type="text"
            placeholder="Search notes..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-gray-950/70 border border-gray-800 rounded-lg text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-500/60 transition-colors"
          />
        </div>
      )}

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2.5 custom-scrollbar">
        <AnimatePresence initial={false}>
          {filteredNotes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500"
            >
              <span className="text-3xl mb-2 opacity-50">📖</span>
              <p className="text-sm font-medium text-gray-400">
                No vocabulary notes yet
              </p>
              <p className="text-xs text-gray-500 mt-1 max-w-[200px]">
                As VANI teaches you English words, live translations and notes appear here.
              </p>
            </motion.div>
          ) : (
            filteredNotes.map((note, index) => (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 15, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, delay: index * 0.03 }}
                className="group relative p-3.5 rounded-xl bg-gray-950/60 border border-gray-800/80 hover:border-indigo-500/40 hover:bg-gray-950/90 transition-all duration-200 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                        {note.english}
                      </span>
                    </div>
                    <div className="text-xs text-emerald-400 font-medium mt-1 leading-relaxed">
                      = {note.hindi}
                    </div>
                  </div>

                  {/* Copy Button */}
                  <button
                    onClick={() => copyToClipboard(note)}
                    title="Copy note"
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg bg-gray-800/80 hover:bg-gray-700 text-gray-400 hover:text-white text-xs"
                  >
                    {copiedId === note.id ? '✓' : '📋'}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-800/40 pt-1.5">
                  <span>English → Hindi</span>
                  <span>
                    {new Date(note.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
