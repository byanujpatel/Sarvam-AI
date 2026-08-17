from sarvamai import SarvamAI
import os
from dotenv import load_dotenv
load_dotenv()

client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)

print(" ============= Anuj Sarvam AI Translation APP ============== \n")

def main():
    while True:

        source = input("Enter source language (English,Hindi): ")
        source_lng_code:str=""
        if source.lower()=="english":
            source_lng_code ="en-IN"
        elif source.lower()=="hindi":
            source_lng_code ="hi-IN"
        else:
            print("\nInvalid source language")
            
        target = input("Enter target language (Hindi,Gujarati): ")
        target_lng_code:str=""
        if target.lower()=="hindi":
            target_lng_code ="hi-IN"
        elif target.lower()=="gujarati":
            target_lng_code ="gu-IN"
        else:
            print("\nInvalid target language")

        user_input = input("\n Enter your test:  ")
        response = client.text.translate(
            input=user_input,
            source_language_code=source_lng_code,
            target_language_code=target_lng_code,
            model="mayura:v1",
            speaker_gender="Male"
        )

        print(">>>",response.translated_text)

        user_interest = input("Do you want to continue? (Y/N) : ")
        if user_interest.lower()=="n":
            break

main()