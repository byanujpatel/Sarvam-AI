from sarvamai import SarvamAI
import os
import subprocess
from dotenv import load_dotenv

load_dotenv()

client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)

print("=============== Anuj Sarvam AI TTS Streaming Demo ===============")

def main():
    print("\n Starting TTS Streaming ... \n")
    chunks:list = []
    for chunk in client.text_to_speech.convert_stream(
        model="bulbul:v3",
        language_code="hi-IN",
        speaker="ashutosh",
        text="नमस्ते! Sarvam AI में आपका स्वागत है। हम India की हर language को voice देते हैं।"
    ):
        chunks.append(chunk)
    audio = b"".join(chunks)

    # We can't play this audio using sarvam.play function because it has bytes
    # We need to write into a file,then we can play 
    filename = "stream_audio.mp3"
    with open(filename,"wb") as f:
        f.write(audio)

    print(f"\n Successully save audio files in {filename}\n")
    subprocess.run(["afplay",filename],check=True)

main()