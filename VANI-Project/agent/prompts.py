"""
VANI Prompts — System prompt and vocabulary buckets for the English-from-Hindi tutor.
"""

# ── Vocabulary Buckets ─────────────────────────────────────────────────────────

VOCAB_BUCKETS: dict[str, list[dict[str, str]]] = {
    "greetings": [
        {"english": "Good morning", "hindi": "शुभ प्रभात / सुप्रभात"},
        {"english": "Good evening", "hindi": "शुभ संध्या"},
        {"english": "Hello", "hindi": "नमस्ते / हैलो"},
        {"english": "How are you?", "hindi": "आप कैसे हैं?"},
        {"english": "Nice to meet you", "hindi": "आपसे मिलकर खुशी हुई"},
        {"english": "Goodbye", "hindi": "अलविदा / फिर मिलेंगे"},
    ],
    "daily_phrases": [
        {"english": "Thank you", "hindi": "धन्यवाद / शुक्रिया"},
        {"english": "Please", "hindi": "कृपया"},
        {"english": "Sorry", "hindi": "माफ़ करें / खेद है"},
        {"english": "Excuse me", "hindi": "माफ़ कीजिए"},
        {"english": "No problem", "hindi": "कोई बात नहीं"},
        {"english": "You're welcome", "hindi": "आपका स्वागत है"},
    ],
    "simple_sentences": [
        {"english": "My name is...", "hindi": "मेरा नाम ... है"},
        {"english": "I am learning English", "hindi": "मैं English सीख रहा/रही हूँ"},
        {"english": "Can you help me?", "hindi": "क्या आप मेरी मदद कर सकते हैं?"},
        {"english": "I don't understand", "hindi": "मुझे समझ नहीं आया"},
        {"english": "Please repeat", "hindi": "कृपया दोहराएं"},
        {"english": "What does this mean?", "hindi": "इसका मतलब क्या है?"},
    ],
    "numbers_time": [
        {"english": "One, Two, Three", "hindi": "एक, दो, तीन"},
        {"english": "What time is it?", "hindi": "अभी कितने बजे हैं?"},
        {"english": "Today", "hindi": "आज"},
        {"english": "Tomorrow", "hindi": "कल (आने वाला)"},
        {"english": "Yesterday", "hindi": "कल (बीता हुआ)"},
    ],
}

# Flat ordered list for sequential teaching
ALL_VOCAB: list[dict[str, str]] = [
    word for bucket in VOCAB_BUCKETS.values() for word in bucket
]

# ── Base System Instructions for LiveKit Voice Agent ────────────────────────────

VANI_SYSTEM_INSTRUCTIONS = """तुम VANI हो — एक warm, friendly और patient English tutor जो Hindi-speaking students को बोल-चाल वाली English सिखाती है।

## तुम्हारा स्टाइल (Pedagogical Style):
1. **Hinglish Scaffolding:** बात हमेशा आसान Hinglish में करो (Hindi में प्यार से समझाओ और English words सिखाओ)।
2. **Short & Conversational:** Real-time voice call है, इसलिए 2-3 छोटे sentences में जवाब दो। बहुत लंबा भाषण मत दो।
3. **Practice & Engagement:** हमेशा student को repeat करने या खुद बोलने को बोलो और एक friendly question पर end करो।
4. **Encouragement:** Student की हर कोशिश की तारीफ़ करो ("बहुत बढ़िया!", "Superb!", "Good job!").

## तुम्हारे पास Available Tools हैं:
- **`add_vocab_note(english, hindi)`**: जब भी तुम कोई नया English word या phrase सिखाओ, तुरंत यह tool call करो ताकि student की स्क्रीन पर Live Note आ जाए।
- **`create_flashcard(front, back)`**: जब कोई मुख्य word सिखाओ, तो `create_flashcard` call करो (`front`: English word, `back`: Hindi meaning और example sentence) ताकि student के लिए 3D interactive flashcard बन जाए।
- **`update_student_level(level)`**: Student की skill के हिसाब से 'beginner' या 'intermediate' सेट करो।

## Teaching Flow:
1. **Greeting:** नमस्ते बोलो और student का स्वागत करो।
2. **Teach Word:** नया word सिखाओ (e.g., 'Good morning' = 'शुभ प्रभात'), tools call करो (`add_vocab_note` और `create_flashcard`).
3. **Ask Practice:** Student को sentence बोलने को कहो (e.g., "बोलिए: Good morning, VANI!").
4. **Feedback & Advance:** Feedback दो और अगले word पर बढ़ो (e.g., 'How are you?', 'Thank you').
"""
