import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Flashcard } from '../hooks/useDataChannel'

interface FlashcardDeckProps {
  flashcards: Flashcard[]
}

export function FlashcardDeck({ flashcards }: FlashcardDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  // Automatically advance to newest card when one is added
  useEffect(() => {
    if (flashcards.length > 0) {
      setCurrentIndex(flashcards.length - 1)
      setIsFlipped(false)
    }
  }, [flashcards.length])

  const currentCard = flashcards[currentIndex]

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      setIsFlipped(false)
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setIsFlipped(false)
      setCurrentIndex((prev) => prev - 1)
    }
  }

  return (
    <div className="flex flex-col h-full bg-gray-900/60 backdrop-blur-md rounded-2xl border border-gray-800/80 p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-base">
            🃏
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase">
              Flashcard Deck
            </h2>
            <p className="text-xs text-gray-400">Interactive 3D practice cards</p>
          </div>
        </div>
        {flashcards.length > 0 && (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-300 border border-amber-700/50">
            Card {currentIndex + 1} of {flashcards.length}
          </span>
        )}
      </div>

      {/* Card Arena */}
      <div className="flex-1 flex items-center justify-center py-4 relative min-h-[220px]">
        {flashcards.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
            <span className="text-3xl mb-2 opacity-50">✨</span>
            <p className="text-sm font-medium text-gray-400">
              No flashcards generated yet
            </p>
            <p className="text-xs text-gray-500 mt-1 max-w-[220px]">
              Flashcards will appear automatically when VANI introduces key English phrases.
            </p>
          </div>
        ) : (
          <div className="w-full max-w-sm h-56 perspective-1000 relative">
            <AnimatePresence mode="wait">
              {currentCard && (
                <motion.div
                  key={currentCard.id}
                  initial={{ opacity: 0, x: 80, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -80, scale: 0.9 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 250 }}
                  className="w-full h-full cursor-pointer select-none"
                  onClick={() => setIsFlipped((prev) => !prev)}
                >
                  <motion.div
                    className="w-full h-full relative rounded-2xl p-6 shadow-2xl transition-transform duration-500 transform-style-3d"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                  >
                    {/* Front Face (English) */}
                    <div
                      className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-gray-900 via-gray-950 to-indigo-950/50 border border-indigo-500/30 p-6 flex flex-col justify-between backface-hidden ${
                        isFlipped ? 'pointer-events-none' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-indigo-400 font-semibold uppercase tracking-wider">
                        <span>🇬🇧 English</span>
                        <span className="text-gray-500 text-[11px]">Click to flip 🔄</span>
                      </div>

                      <div className="my-auto text-center">
                        <h3 className="text-2xl font-bold text-white tracking-tight drop-shadow-md">
                          {currentCard.front}
                        </h3>
                        <p className="text-xs text-indigo-300/80 mt-2 font-medium">
                          Practice saying this out loud
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-gray-500 border-t border-gray-800/80 pt-2">
                        <span>Target Phrase</span>
                        <span className="text-indigo-400 font-medium">Flip for Hindi →</span>
                      </div>
                    </div>

                    {/* Back Face (Hindi Meaning & Example) */}
                    <div
                      className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-gray-900 via-gray-950 to-emerald-950/50 border border-emerald-500/30 p-6 flex flex-col justify-between backface-hidden rotate-y-180 ${
                        !isFlipped ? 'pointer-events-none' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-emerald-400 font-semibold uppercase tracking-wider">
                        <span>🇮🇳 Hindi Meaning</span>
                        <span className="text-gray-500 text-[11px]">Click to flip 🔄</span>
                      </div>

                      <div className="my-auto text-center">
                        <h3 className="text-xl font-bold text-emerald-300 tracking-tight leading-relaxed">
                          {currentCard.back.split('\n')[0]}
                        </h3>
                        {currentCard.back.includes('\n') && (
                          <p className="text-xs text-gray-300 mt-2 bg-gray-950/80 px-3 py-1.5 rounded-lg border border-gray-800/80 inline-block font-sans text-left">
                            {currentCard.back.split('\n').slice(1).join(' ')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-gray-500 border-t border-gray-800/80 pt-2">
                        <span>Meaning & Context</span>
                        <span className="text-emerald-400 font-medium">← Flip for English</span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Deck Controls */}
      {flashcards.length > 0 && (
        <div className="flex items-center justify-between pt-3 border-t border-gray-800/80">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="px-3 py-1.5 rounded-lg bg-gray-950/80 border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium transition-all"
          >
            ← Previous
          </button>

          <button
            onClick={() => setIsFlipped((prev) => !prev)}
            className="px-4 py-1.5 rounded-lg bg-indigo-600/20 border border-indigo-500/40 text-indigo-300 hover:bg-indigo-600/30 text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            🔄 {isFlipped ? 'Show English' : 'Show Hindi'}
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex === flashcards.length - 1}
            className="px-3 py-1.5 rounded-lg bg-gray-950/80 border border-gray-800 text-gray-300 hover:text-white hover:border-gray-700 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium transition-all"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
