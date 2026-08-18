import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

export interface TranscriptLine {
  id: string
  speaker: 'tutor' | 'you'
  text: string
  timestamp?: Date
}

interface TranscriptProps {
  transcript: TranscriptLine[]
  isLive: boolean
  isSpeaking?: boolean
  isThinking?: boolean
}

export function Transcript({ transcript, isLive, isSpeaking, isThinking }: TranscriptProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript, isThinking])

  return (
    <div className="flex flex-col h-full bg-gray-900/60 backdrop-blur-md rounded-2xl border border-gray-800/80 p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400 text-base">
            🎙️
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide uppercase">
              Live Transcript
            </h2>
            <p className="text-xs text-gray-400">Real-time speech recognition & replies</p>
          </div>
        </div>

        {/* Live Audio Activity Indicator */}
        <div className="flex items-center gap-2">
          {isLive && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-950/80 border border-gray-800">
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isSpeaking
                      ? 'bg-indigo-400'
                      : isThinking
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                ></span>
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isSpeaking
                      ? 'bg-indigo-500'
                      : isThinking
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                ></span>
              </span>
              <span className="text-[11px] font-medium text-gray-300">
                {isSpeaking
                  ? 'VANI Speaking 🔊'
                  : isThinking
                  ? 'VANI is thinking… ⏳'
                  : 'Listening to you 🎙️'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Transcript Log */}
      <div className="flex-1 overflow-y-auto mt-3 pr-1 space-y-3 custom-scrollbar min-h-[140px]">
        {transcript.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
            <span className="text-2xl mb-1 opacity-40">💬</span>
            <p className="text-xs font-medium text-gray-400">
              {isLive
                ? 'Speak in Hindi or English into your microphone...'
                : 'Click "Start Lesson" to begin conversation.'}
            </p>
          </div>
        ) : (
          transcript.map((line, idx) => {
            const isTutor = line.speaker === 'tutor'
            return (
              <motion.div
                key={line.id || idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 items-start ${
                  isTutor ? 'justify-start' : 'justify-end'
                }`}
              >
                {isTutor && (
                  <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-xs text-indigo-300 font-bold shrink-0 mt-0.5">
                    V
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    isTutor
                      ? 'bg-gray-950/80 border border-indigo-900/40 text-gray-100'
                      : 'bg-emerald-950/50 border border-emerald-800/40 text-emerald-100'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider ${
                        isTutor ? 'text-indigo-400' : 'text-emerald-400'
                      }`}
                    >
                      {isTutor ? 'VANI (Tutor)' : 'You (Student)'}
                    </span>
                  </div>
                  <p className="leading-relaxed whitespace-pre-wrap">{line.text}</p>
                </div>

                {!isTutor && (
                  <div className="w-7 h-7 rounded-lg bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center text-xs text-emerald-300 font-bold shrink-0 mt-0.5">
                    You
                  </div>
                )}
              </motion.div>
            )
          })
        )}

        {/* Thinking Pulse Bubble */}
        {isThinking && !isSpeaking && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-3 items-start justify-start"
          >
            <div className="w-7 h-7 rounded-lg bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-xs text-indigo-300 font-bold shrink-0 mt-0.5 animate-pulse">
              V
            </div>
            <div className="rounded-2xl px-4 py-2 bg-gray-950/60 border border-indigo-900/40 text-xs text-indigo-300 flex items-center gap-2">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce"></span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]"></span>
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.4s]"></span>
              <span className="text-gray-400 ml-1">VANI is formulating your lesson...</span>
            </div>
          </motion.div>
        )}

        <div ref={scrollRef} />
      </div>
    </div>
  )
}
