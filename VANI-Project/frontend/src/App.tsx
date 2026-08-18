import { useState, useEffect, useRef, useCallback } from 'react'
import {
  Room,
  RoomEvent,
  Track,
  type TranscriptionSegment,
  type Participant,
  type RemoteTrack,
  type RemoteTrackPublication,
  type RemoteParticipant,
} from 'livekit-client'
import { NotesPanel } from './components/NotesPanel'
import { FlashcardDeck } from './components/FlashcardDeck'
import { Transcript, type TranscriptLine } from './components/Transcript'
import { useDataChannel } from './hooks/useDataChannel'
import './index.css'

const TOKEN_SERVER = 'http://localhost:7880'
const ROOM_NAME = 'vani-room'

export default function App() {
  const [connected, setConnected] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [micEnabled, setMicEnabled] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [sessionSeconds, setSessionSeconds] = useState(0)
  const [transcript, setTranscript] = useState<TranscriptLine[]>([])
  const [room, setRoom] = useState<Room | null>(null)
  const roomRef = useRef<Room | null>(null)
  const audioElementsRef = useRef<Map<string, HTMLAudioElement>>(new Map())

  const { notes, flashcards, language, clearData } = useDataChannel(room)

  // Session duration timer
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (connected) {
      interval = setInterval(() => {
        setSessionSeconds((s) => s + 1)
      }, 1000)
    } else {
      setSessionSeconds(0)
    }
    return () => clearInterval(interval)
  }, [connected])

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const appendTranscript = useCallback((line: TranscriptLine) => {
    setTranscript((prev) => {
      const idx = prev.findIndex((l) => l.id === line.id)
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = line
        return updated
      }
      return [...prev, line]
    })
  }, [])

  const connect = async () => {
    setConnecting(true)
    try {
      const res = await fetch(`${TOKEN_SERVER}/token?room=${ROOM_NAME}&identity=student`)
      if (!res.ok) {
        throw new Error(`Token server returned ${res.status}: ${res.statusText}`)
      }
      const { token, url } = await res.json()

      const newRoom = new Room()
      roomRef.current = newRoom
      setRoom(newRoom)

      // Handle remote audio playback (tutor voice)
      newRoom.on(
        RoomEvent.TrackSubscribed,
        (
          track: RemoteTrack,
          publication: RemoteTrackPublication,
          _participant: RemoteParticipant
        ) => {
          if (track.kind === Track.Kind.Audio) {
            console.log('[LiveKit] Subscribed to remote audio track')
            const trackKey = publication.trackSid || track.sid || 'remote-audio'
            const audioElement = track.attach()
            audioElementsRef.current.set(trackKey, audioElement)
            setIsThinking(false)
            setIsSpeaking(true)
          }
        }
      )

      newRoom.on(
        RoomEvent.TrackUnsubscribed,
        (
          track: RemoteTrack,
          publication: RemoteTrackPublication,
          _participant: RemoteParticipant
        ) => {
          if (track.kind === Track.Kind.Audio) {
            const trackKey = publication.trackSid || track.sid || 'remote-audio'
            track.detach()
            audioElementsRef.current.delete(trackKey)
            setIsSpeaking(false)
          }
        }
      )

      // Handle Transcription Events
      newRoom.on(
        RoomEvent.TranscriptionReceived,
        (segments: TranscriptionSegment[], participant?: Participant) => {
          for (const seg of segments) {
            if (!seg.text.trim()) continue
            const identity = participant?.identity ?? ''
            const isStudent = identity === 'student' || participant?.isLocal
            console.log('[Transcript Event]', { identity, isStudent, text: seg.text })

            if (isStudent) {
              // Student finished speaking -> VANI starts thinking
              setIsThinking(true)
            } else {
              // Tutor replied
              setIsThinking(false)
              setIsSpeaking(true)
              setTimeout(() => setIsSpeaking(false), 3000)
            }

            appendTranscript({
              id: seg.id,
              speaker: isStudent ? 'you' : 'tutor',
              text: seg.text,
              timestamp: new Date(),
            })
          }
        }
      )

      newRoom.on(RoomEvent.Disconnected, () => {
        setConnected(false)
        setRoom(null)
        roomRef.current = null
      })

      await newRoom.connect(url, token, { autoSubscribe: true })

      // Publish student microphone
      await newRoom.localParticipant.setMicrophoneEnabled(true)
      setMicEnabled(true)
      setConnected(true)
    } catch (err) {
      console.error('Connection failed:', err)
      alert(
        'Could not connect to LiveKit.\n\nMake sure the token server is running on http://localhost:7880 and the agent is started.'
      )
    } finally {
      setConnecting(false)
    }
  }

  const disconnect = async () => {
    // Detach any audio tracks
    audioElementsRef.current.forEach((el) => {
      el.pause()
      el.remove()
    })
    audioElementsRef.current.clear()

    await roomRef.current?.disconnect()
    roomRef.current = null
    setRoom(null)
    setConnected(false)
    clearData()
    setTranscript([])
  }

  const toggleMic = async () => {
    if (!roomRef.current) return
    const nextState = !micEnabled
    await roomRef.current.localParticipant.setMicrophoneEnabled(nextState)
    setMicEnabled(nextState)
  }

  const getLanguageLabel = () => {
    switch (language) {
      case 'hi':
        return { text: 'हिन्दी (Hindi)', badge: 'हिं' }
      case 'en':
        return { text: 'English', badge: 'EN' }
      case 'hinglish':
      default:
        return { text: 'Hinglish (Bilingual)', badge: 'EN/हिं' }
    }
  }

  const langInfo = getLanguageLabel()

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between px-6 py-3.5 border-b border-gray-800/80 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-500/20">
            वा
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-white tracking-tight">वाणी</span>
              <span className="text-xs px-2 py-0.5 rounded-md bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-semibold">
                VANI AI Tutor
              </span>
            </div>
            <p className="text-[11px] text-gray-400">Learn English with Hindi Scaffolding & Live Flashcards</p>
          </div>
        </div>

        {/* Status Indicators & Language Badge */}
        <div className="flex items-center gap-3">
          {/* Dynamic Language Mode Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-900 border border-gray-800 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
            <span className="text-gray-400 text-[11px]">Mode:</span>
            <span className="text-indigo-300 font-bold">{langInfo.badge}</span>
            <span className="text-gray-500 text-[10px] hidden sm:inline">({langInfo.text})</span>
          </div>

          {/* Connection Status & Timer */}
          <div
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${
              connected
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50'
                : 'bg-gray-900 text-gray-400 border-gray-800'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                connected ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'
              }`}
            ></span>
            <span>{connected ? `Live (${formatTimer(sessionSeconds)})` : 'Offline'}</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Layout */}
      <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-[1600px] w-full mx-auto overflow-hidden">
        {/* Left Panel: Vocab Notes (5 cols) */}
        <div className="lg:col-span-5 h-[340px] lg:h-[460px]">
          <NotesPanel notes={notes} />
        </div>

        {/* Right Panel: Flashcard Deck (7 cols) */}
        <div className="lg:col-span-7 h-[340px] lg:h-[460px]">
          <FlashcardDeck flashcards={flashcards} />
        </div>

        {/* Bottom Full-Width Section: Live Transcript (12 cols) */}
        <div className="lg:col-span-12 h-[260px] lg:h-[280px]">
          <Transcript
            transcript={transcript}
            isLive={connected}
            isSpeaking={isSpeaking}
            isThinking={isThinking}
          />
        </div>
      </main>

      {/* Bottom Floating Control Bar */}
      <footer className="px-6 py-4 border-t border-gray-800/80 bg-gray-950/90 backdrop-blur-lg flex items-center justify-between sticky bottom-0 z-40">
        <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500">
          <span>Powered by</span>
          <span className="font-semibold text-gray-300">LiveKit</span>
          <span>+</span>
          <span className="font-semibold text-indigo-400">Sarvam AI</span>
          <span>(Saaras STT • Sarvam-105B • Bulbul TTS)</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 mx-auto sm:mx-0">
          {connected && (
            <button
              onClick={toggleMic}
              className={`px-4 py-2.5 rounded-xl font-medium text-xs flex items-center gap-2 transition-all border ${
                micEnabled
                  ? 'bg-gray-900 border-gray-700 text-gray-200 hover:bg-gray-800'
                  : 'bg-red-950 border-red-800 text-red-300 hover:bg-red-900'
              }`}
            >
              <span>{micEnabled ? '🎙️ Mic Active' : '🔇 Mic Muted'}</span>
            </button>
          )}

          {!connected ? (
            <button
              onClick={connect}
              disabled={connecting}
              className="px-8 py-3 bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/30 text-sm flex items-center gap-2"
            >
              <span>{connecting ? 'Connecting to VANI…' : '🎙️ Start Lesson'}</span>
            </button>
          ) : (
            <button
              onClick={disconnect}
              className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/20 text-sm flex items-center gap-2"
            >
              <span>⏹ End Lesson</span>
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
