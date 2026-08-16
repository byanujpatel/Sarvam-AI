from sarvamai import SarvamAI
import os
from dotenv import load_dotenv
load_dotenv()

client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)


def main():
    while True:
        user_input = input(" 🧑‍💻 Write your Query here: ")
        if user_input == "exit":
            break

        response = client.chat.completions(
            model="sarvam-105b",
            messages=[
                {"role":"user","content":f"{user_input}"}
            ]
        )

        print(" 🤖 ",response.choices[0].message.content)

main()