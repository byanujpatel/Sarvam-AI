# VANI MVP — Build Plan

**Project:** VANI — Voice-Assisted Native-language Instructor  
**Goal:** Build a browser-based, real-time voice AI tutor that teaches **English to Hindi speakers** — student speaks Hindi, tutor responds in Hinglish, live vocab notes and flashcards appear on screen.  
**Stack:** LiveKit Agents (Python) + Sarvam AI (STT/LLM/TTS) + React frontend  
**Demo Target:** Full conversational flow, English lesson from Hindi, notes + flashcards visible on screen

---

## Architecture Decisions (Locked)

- **Transport:** LiveKit Cloud (free tier) — agent runs locally, frontend on localhost
- **Agent dependency:** `livekit-agents[sarvam]~=1.5` via `uv`
- **Notes/Flashcard push:** LiveKit built-in data channel (no separate WebSocket server)
- **LLM output:** Structured JSON — agent parses `speak` for TTS, publishes `notes`/`flashcard` over data channel
- **Frontend base:** `@livekit/components-react` starter, extended with Notes + Flashcard panels
- **Topic:** Single — Learn English from Hindi (vocab + daily phrases, scaffolded Hinglish)
- **Package manager:** `uv` for Python agent
- **Environment:** `.env` file is present in `VANI-Project/` with all 4 required keys confirmed:
  - `LIVEKIT_URL` ✓
  - `LIVEKIT_API_KEY` ✓
  - `LIVEKIT_API_SECRET` ✓
  - `SARVAM_API_KEY` ✓
  - Sub-Task 1 scaffold step for `.env.example` can reference these exact key names

---

## Repository Structure

```
VANI-Project/
├── agent/
│   ├── main.py              ← Agent entrypoint + LiveKit session setup
│   ├── tutor_brain.py       ← LLM call + JSON parsing + data channel publish
│   ├── state.py             ← In-memory session state dataclass
│   └── prompts.py           ← System prompt, vocab buckets, output schema
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── NotesPanel.tsx
│   │   │   ├── FlashcardDeck.tsx
│   │   │   └── Transcript.tsx
│   │   └── hooks/
│   │       └── useDataChannel.ts
│   └── package.json
├── .env.example
└── PRD.md
```

---

## Sub-Tasks

---

### Sub-Task 1 — Project Scaffold & Environment Setup

**Status:** [x] done

**Intent:**  
Establish the full repository skeleton — both agent and frontend — with working environment configuration. This gives every subsequent sub-task a clean, runnable base to build on.

**Expected Outcomes:**
- `agent/` directory with `uv` project initialized, `livekit-agents[sarvam]~=1.5` declared as dependency
- `frontend/` directory with Vite + React + TypeScript + Tailwind + framer-motion bootstrapped on `@livekit/components-react`
- `.env.example` with all required keys documented
- Both `agent` and `frontend` start without errors (nothing functional yet)

**Todo List:**
1. Create `agent/` — run `uv init`, then `uv add "livekit-agents[sarvam]~=1.5"` and `uv add python-dotenv`
2. Create `agent/state.py` — `TutorSession` dataclass with fields: `student_level`, `words_taught`, `flashcards_generated`, `turn_count`, `english_ratio`
3. Create `agent/main.py` — bare LiveKit agent entrypoint (connect, log "connected", disconnect cleanly)
4. Create `frontend/` — scaffold with `npm create vite` (React + TypeScript template)
5. Install frontend deps: `@livekit/components-react`, `@livekit/client`, `tailwindcss`, `framer-motion`
6. Create `.env.example` with: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `SARVAM_API_KEY`
7. Verify: `uv run python agent/main.py` starts, `npm run dev` in frontend starts without errors

**Relevant Context:**
- LiveKit Agents Python SDK: https://docs.livekit.io/agents/
- Sarvam plugin bundled in `livekit-agents[sarvam]` extra
- `TutorSession.english_ratio` starts at 0.2 (20% English), increases toward 0.7 as `turn_count` grows

---

### Sub-Task 2 — Voice Pipeline (STT → TTS Echo Test)

**Status:** [x] done

**Intent:**  
Wire the full audio pipeline: Silero VAD → Saaras STT → Sarvam Bulbul TTS, so that whatever the student says, the agent echoes it back as speech. This validates the entire audio path before adding the LLM layer.

**Expected Outcomes:**
- Browser opens, student speaks in Hindi, agent hears it via Saaras STT
- Agent echoes the transcript back via Bulbul TTS (Hindi voice)
- Live transcript is visible in the browser (unstyled is fine)
- Language detection heuristic correctly classifies Hindi, Hinglish, English text

**Todo List:**
1. In `agent/main.py`: configure `VoicePipelineAgent` with Silero VAD + Sarvam STT (Saaras) + Sarvam TTS (Bulbul)
2. Implement echo handler: on STT result, return the transcript text as the TTS response
3. Add `detect_language(text: str) -> str` in `agent/tutor_brain.py`:
   - Contains Devanagari Unicode range (U+0900–U+097F) only → `"hi"`
   - Mixed Devanagari + Latin → `"hinglish"`
   - Pure Latin → `"en"`
4. In `frontend/App.tsx`: add basic LiveKit room connection using `@livekit/components-react`
5. Add minimal transcript display (a `<pre>` or `<div>` — styled properly in Sub-Task 4)
6. Test: speak Hindi → echoed in Bulbul Hindi voice; speak English → echoed correctly

**Relevant Context:**
- LiveKit `VoicePipelineAgent` docs for VAD/STT/TTS wiring
- Sarvam Bulbul TTS — pass `language="hi"` for Hindi voice
- `TutorSession` initialized per agent session in `main.py`

---

### Sub-Task 3 — Tutor Brain (LLM + Session State)

**Status:** [x] done

**Intent:**  
Replace the echo handler with the real tutor: Sarvam-1 LLM with a structured JSON output prompt, in-memory session state, and the full English-from-Hindi lesson logic. This is the cognitive core of VANI.

**Expected Outcomes:**
- Every student utterance goes through Sarvam-1 and returns valid structured JSON
- The `speak` field is extracted and spoken via Bulbul TTS
- Session state (`student_level`, `words_taught`, `turn_count`, `english_ratio`) updates correctly
- State machine transitions work: GREETING → LEVEL_CHECK → TEACHING → PRACTICE → FEEDBACK → loop → WRAP_UP
- Tutor starts majority-Hindi, gradually shifts to more English as `turn_count` increases

**Todo List:**
1. Create `agent/prompts.py`:
   - Define `SYSTEM_PROMPT`: tutor persona (VANI, friendly, patient), native=Hindi, target=English, scaffolded Hinglish style, required JSON output schema (see PRD §6.1)
   - Define `VOCAB_BUCKETS`: dict of 4 buckets — Greetings, Daily Phrases, Simple Sentences, Numbers+Time — each with English word + Hindi meaning
2. In `agent/tutor_brain.py`, implement `TutorBrain` class:
   - `__init__`: holds `TutorSession`, Sarvam-1 LLM client, message history list
   - `process_turn(student_text: str) -> TutorResponse`: builds messages with system prompt + history, calls Sarvam-1, parses JSON
   - `TutorResponse` dataclass: `speak`, `language`, `notes`, `flashcard`, `next_action`, `student_level`
3. Implement JSON parse-with-fallback: if LLM returns malformed JSON, regex-extract `"speak"` field so TTS never fails silently
4. Wire `TutorBrain.process_turn()` into the agent's STT callback in `main.py` — replace echo handler
5. Implement state transitions inside `process_turn` — update `turn_count`, `english_ratio`, `words_taught` after each turn
6. Test: full conversational flow — greeting → level check → introduce "Good morning" → student attempts → feedback

**Relevant Context:**
- Sarvam-1 LLM via the sarvam plugin — check if it exposes an OpenAI-compatible chat interface or custom method
- JSON output schema from PRD §6.1 — implement exactly as specified
- State machine from PRD §6.2
- `VOCAB_BUCKETS` drives what the tutor teaches — tutor picks next word from current bucket, advances when student demonstrates understanding
- `english_ratio` in system prompt tells LLM how much English to use in `speak` (e.g., "Use 20% English, 80% Hindi in your response")

---

### Sub-Task 4 — Notes Panel + Flashcard UI

**Status:** [x] done

**Intent:**  
Build the React side panels — Vocab Notes and Flashcards — and wire them to the LiveKit data channel so they update live during the lesson. This is the visible "magic" of VANI.

**Expected Outcomes:**
- `NotesPanel` displays English → Hindi vocab entries, updating in real-time with entry animations
- `FlashcardDeck` shows stacked cards; new cards slide in from the right
- Clicking a card flips it (front = English word, back = Hindi meaning + example) with a 3D CSS flip animation
- LiveKit data channel messages from the agent are received and routed correctly
- Layout matches PRD §7 wireframe: Notes top-left, Flashcards top-right, Transcript bottom

**Todo List:**
1. In `agent/tutor_brain.py` and `agent/main.py`: publish to LiveKit data channel:
   - `{ "type": "notes", "items": [{"english": "...", "hindi": "..."}] }` on `add_vocab_note`
   - `{ "type": "flashcard", "front": "...", "back": "..." }` on `create_flashcard`
2. Create `frontend/src/hooks/useDataChannel.ts`:
   - Subscribe to LiveKit data channel messages using `@livekit/client` room events
   - Parse JSON, dispatch to `notes` or `flashcard` state arrays
3. Create `frontend/src/components/NotesPanel.tsx`:
   - Receives `notes: {english: string, hindi: string}[]` prop
   - Renders animated list — framer-motion `AnimatePresence` + `motion.div` for entry slide-in
   - Each entry: bold English on top, Hindi meaning below in a muted color
4. Create `frontend/src/components/FlashcardDeck.tsx`:
   - Receives `flashcards: {front: string, back: string}[]` prop
   - Each card: 3D flip on click using framer-motion `rotateY` (0° → 180°)
   - New cards slide in from the right (`x: 80 → 0`)
   - Deck navigation (Previous, Next, Flip)
5. Create `frontend/src/components/Transcript.tsx`:
   - Auto-scrolling transcript using LiveKit transcription events
   - Shows "Tutor:" and "You:" turns with distinct styling
6. Assemble 3-panel layout in `App.tsx` matching PRD §7 wireframe
7. Add Devanagari font support: `Noto Sans Devanagari` via Google Fonts in `index.html` / `index.css`
8. Test: run full lesson flow — notes appear, flashcards appear when words are introduced

---

### Sub-Task 5 — Integration Polish + Demo Run

**Status:** [x] done

**Intent:**  
Validate the full end-to-end flow, polish the UI to be demo-ready, and run through the PRD §9 demo script to confirm all acceptance criteria pass.

**Expected Outcomes:**
- Full demo script (PRD §9) runs cleanly: greeting → level check → vocab words → notes + flashcards visible
- UI is visually presentable: clean dark styling, VANI branding, Devanagari renders correctly
- Language badge in top bar shows current language (`EN/हिं`)
- All 6 Definition of Done checkboxes from PRD §10 pass

**Todo List:**
1. In `agent/main.py`: publish current language over data channel after each turn: `{ "type": "language", "value": "hi" | "en" | "hinglish" }` so the UI badge updates
2. In `frontend/App.tsx`: add language badge in top bar — `EN`, `हिं`, or `EN/हिं` based on data channel signal
3. Style pass on all components:
   - Top bar: VANI logo/name, language badge, clean background
   - Notes panel: card-style container, smooth scroll as items grow
   - Flashcard deck: shadow, rounded corners, cursor-pointer on hover
   - Transcript: dark background, auto-scroll, clear speaker labels
4. Run validation checks — ensure agent and frontend compile and build without errors
5. Final check: verify all 6 PRD §10 Definition of Done checkboxes pass

---

## Definition of Done (from PRD §10)

- [x] Browser opens VANI, student can speak in Hindi
- [x] Tutor responds in Hinglish (Hindi explanation + English target words)
- [x] Notes panel updates every 2–3 turns with English → Hindi vocab
- [x] At least 3–4 flashcards generated per session (English front, Hindi back)
- [x] Flashcards are clickable and flip
- [x] End-to-end demo runs in under 3 minutes

---

## Key Risks

| Risk | How We Handle It |
|------|-----------------|
| Sarvam API latency | Keep system prompt tight; structured JSON = no extra LLM call for notes |
| Malformed JSON from LLM | Regex fallback extracts `speak` so TTS never fails |
| Hindi TTS mispronouncing Hinglish | Use Bulbul Hindi voice; test in Sub-Task 2 |
| Student speaks too fast / unclear | Silero VAD handles turn detection |

---

*Plan ready for implementation — switch to Agent mode and execute sub-tasks in order.*
