from groq import Groq
from config import Config

client = Groq(api_key=Config.GROQ_API_KEY)

def generate_medical_summary(conversation):

    try:

        print("[SUMMARY] Generating summary...")

        prompt = f"""
You are an AI Medical Assistant.

Analyze the following doctor-patient conversation.

Extract and organize:

1. Patient Symptoms
2. Duration
3. Possible Diagnosis
4. Medicines Mentioned
5. Recommendations
6. Follow-Up Advice

Return ONLY in this format:

PATIENT INFORMATION

Symptoms:
- item

Duration:
- item

Possible Diagnosis:
- item

Medicines:
- item

Recommendations:
- item

Follow-Up:
- item

Conversation:

{conversation}
"""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "user", "content": prompt}
            ],
            temperature=0.2,
            max_tokens=1024
        )

        summary = response.choices[0].message.content.strip()

        print("[SUMMARY] Done")

        return {
            "success": True,
            "summary": summary
        }

    except Exception as e:

        print(f"[SUMMARY] Error: {e}")

        return {
            "success": False,
            "error": str(e)
        }