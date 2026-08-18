"""
VANI Agent — Real-time English tutor for Hindi speakers powered by LiveKit + Sarvam AI.
"""

import json
import logging
import re
from dotenv import load_dotenv
from livekit import rtc
from livekit.agents import JobContext, WorkerOptions, cli, llm
from livekit.agents.voice import Agent, AgentSession
from livekit.agents.voice.events import ConversationItemAddedEvent
from livekit.plugins import sarvam, silero

from prompts import VANI_SYSTEM_INSTRUCTIONS, ALL_VOCAB
from state import TutorSession
from tutor_brain import detect_language, broadcast_data_message

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("vani-agent")


def extract_vocab_from_text(text: str) -> list[dict[str, str]]:
    """
    Scans spoken assistant text for known taught vocabulary words or quoted English phrases.
    Returns a list of {'english': str, 'hindi': str} entries.
    """
    found: list[dict[str, str]] = []
    text_lower = text.lower()

    # 1. Match from predefined vocabulary list
    for item in ALL_VOCAB:
        eng = item["english"]
        # Match whole phrase or word
        if re.search(r"\b" + re.escape(eng.lower()) + r"\b", text_lower):
            if not any(f["english"].lower() == eng.lower() for f in found):
                found.append({"english": eng, "hindi": item["hindi"]})

    # 2. Match quoted English phrases like "How are you?" or “How are you?” or **"..."**
    quoted = re.findall(r"[\"“\*\*]([A-Za-z\s\?\!\,\.\'\’]{3,35})[\"”\*\*]", text)
    for q in quoted:
        q_clean = q.strip().strip("*").strip('"').strip("“").strip("”").strip()
        if len(q_clean) > 2 and not any(f["english"].lower() == q_clean.lower() for f in found):
            # Check if this phrase exists in ALL_VOCAB for Hindi meaning
            matched_hindi = None
            for item in ALL_VOCAB:
                if item["english"].lower() == q_clean.lower():
                    matched_hindi = item["hindi"]
                    break
            found.append({
                "english": q_clean,
                "hindi": matched_hindi or "English phrase taught by VANI",
            })

    return found


class VaniAgent(Agent):
    def __init__(self, room: rtc.Room, session_state: TutorSession):
        self.room = room
        self.session_state = session_state

        # Function tool: Add vocabulary note
        @llm.function_tool()
        async def add_vocab_note(english: str, hindi: str) -> str:
            """
            Call this tool when teaching a new English word or phrase with its Hindi meaning.
            This publishes a live note and flashcard to the student's screen.
            """
            logger.info(f"[Tool: add_vocab_note] {english} -> {hindi}")
            if english not in self.session_state.words_taught:
                self.session_state.words_taught.append(english)

            # 1. Publish note
            note_payload = {
                "type": "notes",
                "items": [{"english": english, "hindi": hindi}],
            }
            await broadcast_data_message(self.room, note_payload)

            # 2. Also ensure flashcard is created
            card_payload = {
                "type": "flashcard",
                "front": english,
                "back": f"{hindi}\nExample: Practice saying '{english}'",
            }
            await broadcast_data_message(self.room, card_payload)

            return f"Added vocab note and flashcard for '{english}' ({hindi})"

        # Function tool: Create 3D flashcard
        @llm.function_tool()
        async def create_flashcard(front: str, back: str) -> str:
            """
            Call this tool when introducing a key word or phrase that the student should review.
            'front': English word/phrase
            'back': Hindi translation and/or example sentence (e.g. 'शुभ प्रभात\\nExample: Good morning, how are you?')
            This pushes an interactive 3D flashcard to the student's screen.
            """
            logger.info(f"[Tool: create_flashcard] front='{front}' back='{back}'")
            card_obj = {"front": front, "back": back}
            self.session_state.flashcards_generated.append(card_obj)

            card_payload = {
                "type": "flashcard",
                "front": front,
                "back": back,
            }
            await broadcast_data_message(self.room, card_payload)

            # Also publish corresponding note
            note_payload = {
                "type": "notes",
                "items": [{"english": front, "hindi": back.split(chr(10))[0]}],
            }
            await broadcast_data_message(self.room, note_payload)

            return f"Created flashcard for '{front}'"

        # Function tool: Update student level
        @llm.function_tool()
        async def update_student_level(level: str) -> str:
            """
            Update the assessed skill level of the student ('beginner' or 'intermediate').
            """
            logger.info(f"[Tool: update_student_level] {level}")
            self.session_state.student_level = level
            return f"Student level updated to {level}"

        super().__init__(
            instructions=VANI_SYSTEM_INSTRUCTIONS,
            tools=[add_vocab_note, create_flashcard, update_student_level],
            vad=silero.VAD.load(),
            stt=sarvam.STT(
                language="unknown",
                model="saaras:v3",
                mode="transcribe",
                flush_signal=True,
            ),
            llm=sarvam.LLM(model="sarvam-105b"),
            tts=sarvam.TTS(
                target_language_code="hi-IN",
                model="bulbul:v3",
                speaker="pooja",
            ),
        )

    async def auto_sync_spoken_vocab(self, assistant_text: str):
        """Extracts any taught words and broadcasts flashcards/notes automatically."""
        extracted = extract_vocab_from_text(assistant_text)
        for item in extracted:
            eng = item["english"]
            hin = item["hindi"]
            if eng not in self.session_state.words_taught:
                self.session_state.words_taught.append(eng)
                logger.info(f"[AutoSync Vocab] Broadcasting note & flashcard for: {eng}")

                # Broadcast Note
                await broadcast_data_message(
                    self.room,
                    {"type": "notes", "items": [{"english": eng, "hindi": hin}]},
                )

                # Broadcast Flashcard
                await broadcast_data_message(
                    self.room,
                    {
                        "type": "flashcard",
                        "front": eng,
                        "back": f"{hin}\nExample: Let's practice saying '{eng}'!",
                    },
                )

    async def on_user_turn_completed(self, turn_ctx: llm.ChatContext, new_message: llm.ChatMessage):
        """Called when student finishes speaking."""
        student_text = ""
        if isinstance(new_message.content, str):
            student_text = new_message.content
        elif isinstance(new_message.content, list):
            student_text = " ".join(str(c) for c in new_message.content)

        if student_text.strip():
            lang = detect_language(student_text)
            self.session_state.advance_turn()
            logger.info(f"Student Turn #{self.session_state.turn_count} (Detected: {lang}): {student_text}")
            # Broadcast detected language badge update to UI
            await broadcast_data_message(self.room, {"type": "language", "value": lang})

    async def on_enter(self):
        """Send greeting and initial cards when agent joins the room."""
        greeting = "नमस्ते! मैं VANI हूँ — आपकी English tutor। आज हम साथ मिलकर आसान English बोलना सीखेंगे। क्या आप शुरू करने के लिए तैयार हैं?"

        # Broadcast initial language badge
        await broadcast_data_message(self.room, {"type": "language", "value": "hinglish"})

        # Send initial welcome note to student
        await broadcast_data_message(
            self.room,
            {
                "type": "notes",
                "items": [{"english": "Welcome to VANI", "hindi": "वाणी में आपका स्वागत है"}],
            },
        )

        # Send initial starter flashcard
        await broadcast_data_message(
            self.room,
            {
                "type": "flashcard",
                "front": "Good morning",
                "back": "शुभ प्रभात / सुप्रभात\nExample: Good morning, how are you?",
            },
        )

        self.session.say(greeting, allow_interruptions=False)


async def entrypoint(ctx: JobContext):
    await ctx.connect()
    logger.info(f"VANI Agent connected to room: {ctx.room.name}")
    session_state = TutorSession()
    agent = VaniAgent(room=ctx.room, session_state=session_state)

    session = AgentSession(
        turn_detection="vad",
        min_endpointing_delay=0.6,
    )

    # Listen for conversation items and auto-sync flashcards from assistant speech
    @session.on("conversation_item_added")
    def on_conversation_item(ev: ConversationItemAddedEvent):
        if ev.item and ev.item.role == "assistant":
            content_text = ""
            if isinstance(ev.item.content, str):
                content_text = ev.item.content
            elif isinstance(ev.item.content, list):
                content_text = " ".join(str(c) for c in ev.item.content)

            if content_text.strip():
                import asyncio
                asyncio.create_task(agent.auto_sync_spoken_vocab(content_text))

    await session.start(
        agent=agent,
        room=ctx.room,
    )


if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
