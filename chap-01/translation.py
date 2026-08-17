from sarvamai import SarvamAI
import os
from dotenv import load_dotenv
load_dotenv()

client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)

def main():
    response = client.text.translate(
        input="भारत एक महान देश है। इसकी संस्कृति बहुत पुरानी और समृद्ध है।",
        source_language_code="hi-IN",
        target_language_code="en-IN",
        model="mayura:v1",
        speaker_gender="Male"
    )

    print(response.translated_text)

main()