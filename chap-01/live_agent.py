from livekit.agents import JobContext,cli,WorkerOptions
import os 
from dotenv import load_dotenv
from livekit.agents.voice import Agent,AgentSession
from livekit.plugins import sarvam


# load env variable
load_dotenv()

class VoiceAgent(Agent):
    def __init__(self):
        super().__init__(
            instructions="""
                You are a helpful voice assistant.
                Be friendly, concise, and conversational.
                Speak naturally as if you're having a real conversation.
            """,

            # Saaras v3 STT - Converts speech to text
            stt=sarvam.STT(
                language="unknown",
                model="saaras:v3",
                mode="transcribe"
            ),
            
            #Sarvam LLM - Brain  
            llm=sarvam.LLM(
                model="sarvam-105b"
            ),

            # Bulbul TTS - Convert text to speech
            tts=sarvam.TTS(
                target_language_code="en-IN",
                model="bulbul:v3",
                speaker="ashutosh",
            )
        )

    async def on_enter(self):
        """Called when user joins - agent starts the conversation"""
        self.session.generate_reply()

async def entrypoint(ctx:JobContext):
    """Main entry point - LiveKit calls this when a user connects"""
    session = AgentSession()

    await session.start(
        agent=VoiceAgent(),
        room=ctx.room
    )

if __name__== "__main__" :
    cli.run_app(
        WorkerOptions(entrypoint_fnc=entrypoint)
    )