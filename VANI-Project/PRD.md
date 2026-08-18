# PRD — VANI: Voice-Assisted Native-language Instructor

**Project Codename:** VANI (वाणी — "voice/speech" in Sanskrit)
**Status:** Finalized, ready to build

---

## 1. Overview

### 1.1 One-Liner
A real-time voice-based AI tutor that teaches **English to Hindi speakers** — conversing in Hinglish (Hindi explanations + English vocabulary), generating **live notes and flashcards** as it teaches, all powered by **Sarvam's full Indic AI stack**.

### 1.2 Problem
Hindi-speaking learners who want to learn English have no voice-first, bilingual tutor that:
- Explains in their native language (Hindi)
- Gradually introduces English naturally
- Creates a visible artifact (notes + flashcards) from the spoken lesson

### 1.3 Solution
A browser-based voice tutor that:
- **Listens** to the student in Hindi via WebRTC
- **Teaches** English using Hindi explanations + English target words/phrases (Hinglish scaffolding)
- **Takes notes** silently and pushes them to a side panel (English word + Hindi meaning)
- **Generates flashcards** at teachable moments — English front, Hindi back — with flip animations
- **Gradually increases** English in responses as the student improves

---

## 2. Goals & Non-Goals

### 2.1 Goals (MVP)
- Real-time voice conversation over WebRTC
- Student speaks Hindi; tutor responds in Hinglish (scaffolded bilingual)
- Live notes panel: English word/phrase + Hindi meaning
- Flashcard generation: English front, Hindi back, flip animation
- Conversational English lessons (greetings, daily phrases, simple sentences)
- A 3-minute demo that lands

### 2.2 Non-Goals (Explicitly Cut)
- Subject topics (Newton's Laws, Photosynthesis, Fractions — removed)
- Other language pairs (Tamil→English, Telugu→English, etc.)
- User authentication / accounts
- Persistent storage / database
- Long-term memory across sessions
- Mobile-responsive polish
- Tutor avatar / video
- Analytics / logging infrastructure
- Production-grade error handling

---

## 3. Tech Stack

| Layer | Tool | Model / Product |
|-------|------|-----------------|
| **Transport** | LiveKit Agents | WebRTC (browser-based) |
| **VAD** | Silero VAD | — |
| **Speech-to-Text** | Sarvam | **Saaras** |
| **LLM** | Sarvam | **Sarvam-1** |
| **Text-to-Speech** | Sarvam | **Bulbul** |
| **Frontend UI** | React + Tailwind + framer-motion | `@livekit/components-react` extended |
| **State** | In-memory Python dict | Session-scoped only |
| **Real-time push** | LiveKit data channel | Notes + Flashcards |
| **Agent dependency** | `livekit-agents[sarvam]~=1.5` | uv |

---

## 4. User Story

> A Hindi-speaking student opens VANI, clicks "Start Lesson", and starts speaking in Hindi. The tutor greets them in Hinglish — "नमस्ते! आज हम English सीखेंगे." As the lesson progresses, the tutor explains English words and phrases in Hindi, uses them in sentences, and asks the student to repeat or respond. Key vocabulary appears in the **Notes panel** (English + Hindi meaning) and **flashcards slide in** (English front, Hindi back). By the end, the student has a reviewable flashcard deck and clean vocab notes.

---

## 5. Core Flows

### Flow 1 — Onboarding
1. User clicks "Start Lesson"
2. Tutor greets in Hinglish: *"नमस्ते! मैं VANI हूँ। आज हम English बोलना सीखेंगे।"*
3. Tutor asks level: *"क्या आप बिल्कुल शुरू से सीखना चाहते हैं, या थोड़ा पहले से आता है?"*
4. Student responds in Hindi → tutor detects level, begins lesson

### Flow 2 — Teaching Loop
1. Tutor introduces an English word/phrase with Hindi explanation
2. Tutor uses it in a sentence, asks student to try
3. Student responds (in Hindi or attempts English)
4. Tutor gives feedback in Hinglish, reinforces, moves forward

### Flow 3 — Live Note Generation
- Every 2–3 tutor turns, a new vocab note is silently extracted
- Note format: **English word/phrase** → **Hindi meaning**
- Pushed to Notes panel via LiveKit data channel

### Flow 4 — Flashcard Generation
- When a new word or phrase is introduced, a flashcard is generated
- **Front:** English word/phrase
- **Back:** Hindi meaning + example sentence
- Card slides in from the right with a flip animation

### Flow 5 — Scaffolded Language Progression
- Tutor starts with majority Hindi, minimal English
- As lesson progresses, English ratio in tutor speech gradually increases
- Student is nudged: *"अब आप खुद English में बोलने की कोशिश करें"*

---

## 6. Tutor Brain Design

### 6.1 System Prompt (Structured JSON Output)

Every LLM response is structured JSON:

```json
{
  "speak": "string — what the tutor says out loud (Hinglish)",
  "language": "hi | en | hinglish",
  "notes": [
    { "english": "Good morning", "hindi": "शुभ प्रभात / सुबह की greeting" }
  ],
  "flashcard": {
    "front": "Good morning",
    "back": "शुभ प्रभात\nउदाहरण: Good morning, how are you?"
  } | null,
  "next_action": "introduce_word | practice | give_feedback | wrap_up",
  "student_level": "beginner | intermediate"
}
```

### 6.2 State Machine (In-Memory)

```
GREETING
  → LEVEL_CHECK
  → TEACHING (introduce word/phrase)
  → PRACTICE (student attempts English)
  → FEEDBACK (tutor corrects/reinforces)
  → loop back to TEACHING
  → WRAP_UP
```

**Tracked state per session:**
- `student_level` (beginner / intermediate)
- `words_taught[]`
- `flashcards_generated[]`
- `turn_count`
- `english_ratio` (float, increases over session)

### 6.3 Language Detection
- Devanagari script → `"hi"`
- Mixed Devanagari + Latin → `"hinglish"`
- Pure Latin → `"en"`
- LLM's own `language` signal is primary; heuristic is fallback

---

## 7. UI Layout

```
┌──────────────────────────────────────────────────────────┐
│  VANI — English सीखें                     [EN/हिं]       │
├──────────────────────────────────────────────────────────┤
│                          │                               │
│   📝 VOCAB NOTES         │   🃏 FLASHCARDS               │
│   ──────────────         │   ──────────                  │
│   • Good morning         │   ┌──────────┐               │
│     = शुभ प्रभात         │   │Good      │  ← flip        │
│   • How are you?         │   │morning   │               │
│     = आप कैसे हैं?       │   └──────────┘               │
│   • Thank you            │                               │
│     = धन्यवाद            │   ┌──────────┐               │
│                          │   │How are   │               │
│                          │   │you?      │               │
│                          │   └──────────┘               │
├──────────────────────────┴───────────────────────────────┤
│  🎙️  LIVE TRANSCRIPT (auto-scrolling)                    │
│  Tutor: "अब आप बोलें — Good morning!"                   │
│  You:   "Good... morning?"                               │
└──────────────────────────────────────────────────────────┘
```

---

## 8. Lesson Content (English Vocabulary Buckets)

| Bucket | Examples |
|--------|---------|
| **Greetings** | Good morning, Good evening, Hello, Hi, How are you?, Nice to meet you |
| **Daily Phrases** | Thank you, Please, Sorry, Excuse me, No problem, You're welcome |
| **Simple Sentences** | My name is..., I am learning English, Can you help me?, I don't understand |
| **Numbers + Time** | One to ten, What time is it?, Today, Tomorrow, Yesterday |

Tutor cycles through these buckets in order, adapting to student pace.

---

## 9. Demo Script (3 minutes)

1. **Open VANI** — Tutor: *"नमस्ते! मैं VANI हूँ। आज हम English सीखेंगे। क्या आप तैयार हैं?"*
2. **Student (Hindi):** *"हाँ, मैं तैयार हूँ"*
3. **Tutor (Hinglish):** Introduces "Good morning" — explains in Hindi, uses in sentence
4. **Note appears** in Notes panel: `Good morning = शुभ प्रभात`
5. **Flashcard slides in** — student clicks, flips to see Hindi meaning
6. **Tutor:** Asks student to say "Good morning" — student attempts
7. **Tutor:** Gives feedback, introduces "How are you?"
8. **End:** Notes panel has 3–4 vocab entries, flashcard deck ready for review

---

## 10. Definition of Done

- [ ] Browser opens VANI, student can speak in Hindi
- [ ] Tutor responds in Hinglish (Hindi explanation + English target words)
- [ ] Notes panel updates every 2–3 turns with English → Hindi vocab
- [ ] At least 3–4 flashcards generated per session (English front, Hindi back)
- [ ] Flashcards are clickable and flip
- [ ] End-to-end demo runs in under 3 minutes

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Sarvam API latency | Keep system prompt tight; structured JSON = no extra LLM call for notes |
| Malformed JSON from LLM | Regex fallback extracts `speak` so TTS never fails |
| Hindi TTS mispronouncing Hinglish | Use Bulbul Hindi voice; test early |
| Student speaks too fast / unclear | Silero VAD handles turn detection |

---

## 12. Out of Scope (Future)

- Other language pairs (Hindi→Tamil, etc.)
- Pronunciation scoring
- Long-term vocabulary retention tracking
- Grammar lessons (just vocab + phrases for MVP)
- Mobile apps

---

## 13. References

- Sarvam AI: https://www.sarvam.ai/
- LiveKit Agents: https://docs.livekit.io/agents/
- Silero VAD: https://github.com/snakers4/silero-vad
- framer-motion: https://www.framer.com/motion/

---

*End of PRD — Learn English from Hindi, voice-first, powered by Sarvam.*
