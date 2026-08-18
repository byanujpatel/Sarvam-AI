import { useState, useEffect, useCallback } from 'react'
import { Room, RoomEvent, type RemoteParticipant } from 'livekit-client'

export interface VocabNote {
  id: string
  english: string
  hindi: string
  timestamp: Date
}

export interface Flashcard {
  id: string
  front: string
  back: string
  timestamp: Date
}

export type SupportedLanguage = 'hi' | 'en' | 'hinglish'

export function useDataChannel(room: Room | null) {
  const [notes, setNotes] = useState<VocabNote[]>([])
  const [flashcards, setFlashcards] = useState<Flashcard[]>([])
  const [language, setLanguage] = useState<SupportedLanguage>('hinglish')

  const addNote = useCallback((english: string, hindi: string) => {
    if (!english || !hindi) return
    setNotes((prev) => {
      // Avoid duplicate notes for the same English term
      if (prev.some((n) => n.english.toLowerCase() === english.trim().toLowerCase())) {
        return prev
      }
      return [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          english: english.trim(),
          hindi: hindi.trim(),
          timestamp: new Date(),
        },
      ]
    })
  }, [])

  const addFlashcard = useCallback((front: string, back: string) => {
    if (!front || !back) return
    setFlashcards((prev) => {
      // Avoid duplicate flashcards with same front text
      if (prev.some((f) => f.front.toLowerCase() === front.trim().toLowerCase())) {
        return prev
      }
      return [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          front: front.trim(),
          back: back.trim(),
          timestamp: new Date(),
        },
      ]
    })
  }, [])

  const clearData = useCallback(() => {
    setNotes([])
    setFlashcards([])
    setLanguage('hinglish')
  }, [])

  useEffect(() => {
    if (!room) return

    const handleDataReceived = (
      payload: Uint8Array | string | ArrayBuffer,
      _participant?: RemoteParticipant
    ) => {
      try {
        let jsonString: string
        if (typeof payload === 'string') {
          jsonString = payload
        } else if (payload instanceof Uint8Array || payload instanceof ArrayBuffer) {
          jsonString = new TextDecoder('utf-8').decode(payload)
        } else {
          jsonString = new TextDecoder('utf-8').decode(new Uint8Array(payload as ArrayLike<number>))
        }

        const data = JSON.parse(jsonString)
        console.log('[DataChannel Received Payload]', data)

        if (data.type === 'notes' && Array.isArray(data.items)) {
          data.items.forEach((item: { english?: string; hindi?: string }) => {
            if (item.english && item.hindi) {
              addNote(item.english, item.hindi)
            }
          })
        } else if (data.type === 'flashcard' && data.front && data.back) {
          addFlashcard(data.front, data.back)
        } else if (data.type === 'language' && data.value) {
          const val = data.value.toLowerCase()
          if (val === 'hi' || val === 'en' || val === 'hinglish') {
            setLanguage(val as SupportedLanguage)
          }
        }
      } catch (err) {
        console.error('[DataChannel Error] Failed to decode message:', err)
      }
    }

    room.on(RoomEvent.DataReceived, handleDataReceived)

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived)
    }
  }, [room, addNote, addFlashcard])

  return {
    notes,
    flashcards,
    language,
    addNote,
    addFlashcard,
    clearData,
  }
}
