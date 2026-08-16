from sarvamai import SarvamAI
from sarvamai.play import save,play
import os
from dotenv import load_dotenv

load_dotenv()

client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)

print("=============== Anuj Sarvam AI TTS Demo ===============")

def main():
    user_input = input("🧑‍💻 Enter your test: ")
    audio = client.text_to_speech.convert(
        model="bulbul:v3",
        language_code="en-IN",
        speaker="ashutosh",
        text=user_input
    )

    # save audio file
    # save(audio,"tts_audio.mp3")

    print("\n Playing Audio ... \n")
    play(audio)

main()