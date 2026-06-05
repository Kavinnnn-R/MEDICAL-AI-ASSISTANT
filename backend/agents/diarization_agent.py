from groq import Groq
from config import Config

client = Groq(api_key=Config.GROQ_API_KEY)

def diarize_transcript(transcript):
    try:
        print("[DIARIZATION] Processing transcript...")

        prompt = f"""
You are a medical conversation analyzer.

Your job is to split this transcript into a proper Doctor and Patient dialogue format.

Rules:
- Doctor asks questions, examines, advises, prescribes
- Patient describes symptoms, answers questions, asks about treatment
- ALWAYS format each line starting with "Doctor:" or "Patient:"
- Each speaker gets their OWN separate line
- Never put both speakers on the same line
- Split the conversation naturally like a real consultation

Example:

Doctor: Good morning, how can I help you today?
Patient: Good morning doctor, I have headache and fever since two days.
Doctor: How long have you had this fever?
Patient: Since yesterday night. I also have body pain and cold.
Doctor: Do you have any other symptoms?
Patient: No doctor, just these symptoms.

Transcript:
{transcript}

Return ONLY the dialogue lines.
"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.2,
            max_tokens=1024
        )

        diarized = response.choices[0].message.content.strip()

        print(f"[DIARIZATION] Done:\n{diarized}")

        return {
            "success": True,
            "diarized": diarized,
            "raw": transcript
        }

    except Exception as e:
        print(f"[DIARIZATION] Error: {e}")

        return {
            "success": False,
            "error": str(e),
            "diarized": transcript
        }