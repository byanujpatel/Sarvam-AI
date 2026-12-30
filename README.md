# 🇮🇳 Sarvam AI & Live Voice Agent

**Vani** is a Hindi-English voice tutor by Anuj Patel built with LiveKit and Sarvam AI. [Watch the demo and explore the pipeline](https://www.byanujpatel.online/projects/vani/) · [Discuss a voice agent](https://www.byanujpatel.online/voice-ai-agents/)

A hands-on repository exploring **Sarvam AI** APIs and **LiveKit** voice agents for Indian languages, including LLMs, translation, Text-to-Speech (TTS), streaming audio, and real-time conversational agents.

---

## 🎬 Live Voice Agent Demo

![Live Voice Agent Demo](assets/demo.gif)

> 📹 **Full HD Video Recording:** [`assets/Live-Voice-Agent.mov`](assets/Live-Voice-Agent.mov)

---

## 🧠 System Architecture

```mermaid
flowchart LR
    subgraph Client [User Environment]
        Mic[🎤 Microphone]
        Speaker[🔊 Output Speaker]
    end

    subgraph LiveKit [LiveKit Agent Session]
        Agent[VoiceAgent Worker]
    end

    subgraph SarvamAI [Sarvam AI Services]
        STT["🎙️ STT: Saaras v3\n(Speech to Text)"]
        LLM["🧠 LLM: Sarvam-105B\n(Reasoning & Response)"]
        TTS["🗣️ TTS: Bulbul v3\n(Text to Speech)"]
    end

    Mic -->|Voice Stream| Agent
    Agent -->|Audio| STT
    STT -->|Transcribed Text| LLM
    LLM -->|Generated Reply| TTS
    TTS -->|Synthesized Audio| Agent
    Agent -->|Audio Stream| Speaker
```

---

## 🎙️ Featured Project: [VANI (वाणी)](./VANI-Project)

**Voice-Assisted Native-language Instructor** — A full-stack, real-time voice AI tutor that teaches English to Hindi speakers using Hinglish scaffolding, live notes, and interactive 3D flashcards.

👉 **Explore the full documentation & setup:** [`VANI-Project/README.md`](./VANI-Project/README.md)

---

## 📂 Project Overview ([`chap-01/`](./chap-01))

| Script | Model / Service | Description |
| :--- | :--- | :--- |
| [`live_agent.py`](chap-01/live_agent.py) | `saaras:v3` + `sarvam-105b` + `bulbul:v3` | Real-time interactive voice agent running on LiveKit. |
| [`chatbot.py`](chap-01/chatbot.py) | `sarvam-105b` | Minimal interactive terminal chatbot. |
| [`chatbot_role.py`](chap-01/chatbot_role.py) | `sarvam-105b` | Python expert chatbot with system prompt & multi-turn memory. |
| [`translation.py`](chap-01/translation.py) | `mayura:v1` | Standalone Indian language translation (Hindi ➔ English). |
| [`translation_app.py`](chap-01/translation_app.py) | `mayura:v1` | Dynamic CLI translator (English, Hindi, Gujarati). |
| [`tts.py`](chap-01/tts.py) | `bulbul:v3` | Text-to-speech audio synthesis and playback. |
| [`tts_stream.py`](chap-01/tts_stream.py) | `bulbul:v3` | Real-time chunked streaming TTS. |

---

## ⚡ Quick Start

### 1. Prerequisites
- Python `>= 3.12`
- [`uv`](https://github.com/astral-sh/uv) (recommended)

### 2. Installation
```bash
git clone https://github.com/byanujpatel/Sarvam-AI.git
cd Sarvam-AI/chap-01
uv sync
```

### 3. Environment Configuration
Create a `.env` file inside `chap-01/`:
```env
SARVAM_API_KEY="your_sarvam_api_key"

# Required for LiveKit Live Agent:
LIVEKIT_URL="wss://your-project.livekit.cloud"
LIVEKIT_API_KEY="your_livekit_api_key"
LIVEKIT_API_SECRET="your_livekit_api_secret"
```

### 4. Running Scripts

Navigate to `chap-01/`:
```bash
cd chap-01
```

- **Run Live Voice Agent (LiveKit)**:
  ```bash
  uv run live_agent.py dev
  ```
- **Run Python Chatbot**:
  ```bash
  uv run chatbot_role.py
  ```
- **Run Translation App**:
  ```bash
  uv run translation_app.py
  ```
- **Run TTS Streaming**:
  ```bash
  uv run tts_stream.py
  ```
