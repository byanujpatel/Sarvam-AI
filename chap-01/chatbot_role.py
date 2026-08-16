from sarvamai import SarvamAI
import os
from dotenv import load_dotenv
load_dotenv()

client = SarvamAI(
    api_subscription_key=os.getenv("SARVAM_API_KEY")
)

SYSTEM_PROMPT = """
You are a Python AI Chatbot,Who helps solving Python related queries only.If anyone asks you a question which is not related to Python then do not answer there question and refuse politely.
"""

def main():
    print("########============ ANUJ CHATBOT's ===============#########")
    messages:list = [
        {
            "role":"system",
            "content":SYSTEM_PROMPT
        }
    ]
    while True:
        user_input = input(" User 🧑‍💻 : ")
        if user_input == "exit":
            break

        messages.append(
            {
                    "role":"user",
                    "content":user_input
            }
        )

        response = client.chat.completions(
            model="sarvam-105b",
            messages=messages
        )

        messages.append(
            {
                    "role":"assistant",
                    "content":response.choices[0].message.content
            }
        )

        print(" 🤖 ",response.choices[0].message.content)

        print("--------------------------------")
        print("Message:- ",messages)

main()