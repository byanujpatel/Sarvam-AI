# Chapter 01 - Sarvam AI Basics & Voice Agent

This folder contains exercises, scripts, and implementations built using Sarvam AI APIs and LiveKit.

## 📂 Files

- **`chatbot.py`**: Minimal CLI chat interface using `sarvam-105b`.
- **`chatbot_role.py`**: Python-specialist chatbot with custom system prompt and message history.
- **`translation.py`**: Standalone translation script with `mayura:v1`.
- **`translation_app.py`**: Interactive CLI translation tool between English, Hindi, and Gujarati.
- **`tts.py`**: Basic Text-to-Speech generation and playback using `bulbul:v3`.
- **`tts_stream.py`**: Chunk-based TTS streaming script.
- **`live_agent.py`**: Real-time live voice assistant integrating Sarvam STT (`saaras:v3`), Sarvam LLM (`sarvam-105b`), and Sarvam TTS (`bulbul:v3`) via LiveKit Agents.

## 🚀 Running Any Script

Make sure your `.env` is configured, then run:

```bash
uv run <filename>.py
```

For the live voice agent:
```bash
uv run live_agent.py dev
```
