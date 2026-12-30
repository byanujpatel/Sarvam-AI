# 🎙️ VANI — Voice-Assisted Native-language Instructor

**Vani** is a Hindi-English voice tutor by Anuj Patel built with LiveKit and Sarvam AI. [Watch the demo and explore the pipeline](https://www.byanujpatel.online/projects/vani/) · [Discuss a voice agent](https://www.byanujpatel.online/voice-ai-agents/)

> **वाणी (VANI)** — An intelligent, real-time voice AI tutor that teaches **English to Hindi speakers** through scaffolded bilingual conversation (Hinglish), real-time vocabulary note extraction, and interactive 3D flashcards — powered entirely by **Sarvam AI** and **LiveKit Agents**.

---

## 🌟 Key Highlights

- 🗣️ **Conversational Hinglish Instruction**: Native Hindi explanations paired with English vocabulary and daily phrases for natural language acquisition.
- ⚡ **Ultra-Low Latency Voice Pipeline**: Powered by **LiveKit WebRTC**, **Silero VAD**, **Sarvam Saaras STT**, **Sarvam-105B LLM**, and **Sarvam Bulbul TTS**.
- 📝 **Live Vocabulary Notes**: Automatic extraction of taught English words/phrases and Hindi meanings, synced silently to the UI via LiveKit Data Channels.
- 🗂️ **Interactive 3D Flashcards**: Real-time generation of flip flashcards (English front, Hindi translation & usage back) with mastery tracking.
- 🌐 **Dynamic Language Detection**: Live tracking of speaker language (Hindi, English, or Hinglish) displayed with dynamic status badges.
- 📊 **Live Transcript & Audio Feedback**: Visual transcript feed, speaker activity wave bars, and real-time agent status indicators.

---

## 🧠 System Architecture

```mermaid
flowchart TB
    subgraph Browser ["Student Browser (React + Vite)"]
        Mic["🎤 Microphone"]
        Speaker["🔊 Speaker"]
        UI["🖥️ VANI Dashboard\n(Transcript • Notes • 3D Flashcards)"]
    end

    subgraph TokenServer ["Token Server (Python HTTP)"]
        TS["🔑 JWT Token Generator\n(:7880)"]
    end

    subgraph LiveKitCloud ["LiveKit Cloud (WebRTC)"]
        AudioRoom["🔊 Audio Stream"]
        DataChannel["📡 Data Channel (JSON Events)"]
    end

    subgraph AgentWorker ["VANI Agent Worker (LiveKit Agents)"]
        VAD["⚡ Silero VAD"]
        STT["🎙️ Sarvam Saaras STT\n(saaras:v3)"]
        Brain["🧠 VANI Tutor Agent\n(sarvam-105b)"]
        TTS["🗣️ Sarvam Bulbul TTS\n(bulbul:v3 - Pooja)"]
        State["💾 Session State\n(Vocab / Turns / Level)"]
    end

    UI -->|1. Request Token| TS
    TS -->|2. Return JWT & URL| UI
    UI -->|3. Connect Room| AudioRoom
    Mic -->|Voice Stream| AudioRoom
    AudioRoom -->|Audio Stream| VAD
    VAD --> STT
    STT -->|Transcribed Text| Brain
    Brain <-->|Track Progress| State
    Brain -->|Tutor Speech| TTS
    TTS -->|Synthesized Audio| AudioRoom
    AudioRoom -->|Audio Stream| Speaker
    Brain -->|Push Notes / Cards / Lang| DataChannel
    DataChannel -->|Real-time Events| UI
```

---

## 🛠️ Tech Stack

| Layer | Component / Tool | Details |
|---|---|---|
| **Voice Transport** | [LiveKit Cloud](https://cloud.livekit.io) | Low-latency WebRTC audio streaming |
| **Voice Activity Detection** | [Silero VAD](https://github.com/snakers4/silero-vad) | Millisecond-accurate speech boundary detection |
| **Speech-to-Text (STT)** | Sarvam AI | `saaras:v3` (Auto Indic/English speech recognition) |
| **LLM & Tutor Brain** | Sarvam AI | `sarvam-105b` (Bilingual conversational reasoning & tool calling) |
| **Text-to-Speech (TTS)** | Sarvam AI | `bulbul:v3` (Speaker: `pooja`, Hindi natural voice) |
| **Agent Framework** | `livekit-agents[sarvam,silero]` | Python 3.12+ async voice agent |
| **Frontend UI** | React 19 + TypeScript + Vite | Tailwind CSS v4, Framer Motion, `@livekit/components-react` |
| **Real-time Sync** | LiveKit Data Channel | Structured JSON messages for notes, flashcards & language status |

---

## 📂 Project Structure

```
VANI-Project/
├── agent/
│   ├── main.py              # LiveKit Voice Agent entrypoint & event listeners
│   ├── prompts.py           # System prompts, scaffolded curriculum & vocab banks
│   ├── state.py             # Session state dataclass (words taught, turns, levels)
│   ├── token_server.py      # HTTP server generating LiveKit room access tokens
│   ├── tutor_brain.py       # Language detection & data channel broadcaster
│   └── pyproject.toml       # Python package configuration (uv)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FlashcardDeck.tsx  # 3D animated flip flashcards with mastery controls
│   │   │   ├── NotesPanel.tsx     # Real-time vocabulary notes panel
│   │   │   └── Transcript.tsx     # Live conversation transcript & speech bubbles
│   │   ├── hooks/
│   │   │   └── useDataChannel.ts  # LiveKit data channel subscriber hook
│   │   ├── App.tsx          # Main dashboard UI & WebRTC room connection
│   │   ├── index.css        # Tailwind styles & custom animations
│   │   └── main.tsx         # React app entry point
│   ├── package.json         # Frontend dependencies & scripts
│   └── vite.config.ts       # Vite build configuration
├── .env.example             # Template for API credentials
├── PRD.md                   # Product Requirements Document
├── vani-mvp-plan.md         # MVP Architecture & Execution Plan
└── README.md                # Project documentation
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Python `>= 3.12`**
- [**`uv`**](https://github.com/astral-sh/uv) (recommended Python package manager)
- **Node.js `>= 18`** & **`npm`**
- **Sarvam AI API Key** ([sarvam.ai](https://www.sarvam.ai/))
- **LiveKit Cloud Project** ([cloud.livekit.io](https://cloud.livekit.io))

---

### 2. Environment Configuration

Create a `.env` file in `VANI-Project/` (or copy `.env.example`):

```env
# LiveKit Cloud credentials (https://cloud.livekit.io)
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret

# Sarvam AI API Key (https://www.sarvam.ai/)
SARVAM_API_KEY=your_sarvam_api_key
```

---

### 3. Installation

#### A. Setup Agent (Python)
```bash
cd agent
uv sync
```

#### B. Setup Frontend (React)
```bash
cd ../frontend
npm install
```

---

### 4. Running the Application

To run the complete system, open **3 terminal windows**:

#### 🔹 Terminal 1: Start Token Server
```bash
cd agent
uv run python token_server.py
```
> Runs the local token dispenser at `http://localhost:7880`.

#### 🔹 Terminal 2: Start VANI Voice Agent Worker
```bash
cd agent
uv run python main.py dev
```
> Connects the voice agent to LiveKit Cloud, waiting for student sessions.

#### 🔹 Terminal 3: Start Frontend Dev Server
```bash
cd frontend
npm run dev
```
> Launches the React interface at `http://localhost:5173`.

---

## 🎮 Using VANI

1. Open your browser and navigate to **`http://localhost:5173`**.
2. Ensure your microphone permissions are allowed.
3. Click **"Start Lesson"** to initiate the WebRTC session.
4. **VANI** will greet you in Hinglish:
   > *"नमस्ते! मैं VANI हूँ — आपकी English tutor। आज हम साथ मिलकर आसान English बोलना सीखेंगे..."*
5. Speak in Hindi (e.g., *"हाँ, मुझे बेसिक इंग्लिश सीखनी है"*).
6. Watch as:
   - Your speech is recognized and shown in the **Transcript**.
   - Your language is detected (Hindi / Hinglish / English badge).
   - English words taught appear in the **Notes Panel**.
   - Interactive **3D Flashcards** slide in for practice.
   - Click any flashcard to flip between English and Hindi!

---

## 📡 LiveKit Data Channel Protocol

VANI uses LiveKit Data Channels to push synchronized JSON payloads from the Python agent to the React frontend:

### 1. Vocabulary Note
```json
{
  "type": "notes",
  "items": [
    {
      "english": "Good morning",
      "hindi": "शुभ प्रभात / सुबह की greeting"
    }
  ]
}
```

### 2. Interactive Flashcard
```json
{
  "type": "flashcard",
  "front": "Good morning",
  "back": "शुभ प्रभात\nExample: Practice saying 'Good morning'!"
}
```

### 3. Detected Language Update
```json
{
  "type": "language",
  "value": "hi"
}
```

---

## 🛡️ Troubleshooting

- **Microphone Not Working / No Audio**:
  - Check browser permissions for microphone access.
  - Verify your default input/output audio devices in OS settings.
- **Agent Doesn't Respond**:
  - Verify that `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and `SARVAM_API_KEY` are properly configured in `.env`.
  - Check Terminal 2 (`main.py dev`) logs for LiveKit connection or Sarvam quota errors.
- **Frontend Fails to Connect**:
  - Ensure Terminal 1 (`token_server.py`) is running and accessible at `http://localhost:7880`.
- **CORS Issues**:
  - The token server includes default permissive CORS headers (`Access-Control-Allow-Origin: *`). Ensure no firewall or proxy is blocking port `7880`.

---

## 📄 License & Acknowledgments

- Powered by [Sarvam AI](https://www.sarvam.ai/) Indic voice and language models (`Saaras`, `Sarvam-105B`, `Bulbul`).
- Real-time WebRTC infrastructure by [LiveKit](https://livekit.io/).
