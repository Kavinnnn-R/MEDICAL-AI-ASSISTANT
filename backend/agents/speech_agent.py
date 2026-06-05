import os
from groq import Groq
from config import Config

from agents.diarization_agent import diarize_transcript
from agents.summary_agent import generate_medical_summary
from agents.report_agent import generate_report

client = Groq(api_key=Config.GROQ_API_KEY)

def transcribe_audio(file_path, doctor_id="unknown", patient_id="unknown"):
    try:
        print(f"[GROQ WHISPER] Transcribing: {file_path}")

        with open(file_path, "rb") as audio_file:
            response = client.audio.transcriptions.create(
                model="whisper-large-v3",
                file=audio_file,
                response_format="text",
                language="en"
            )

        transcript = response.strip()

        print(f"[GROQ WHISPER] Done: {transcript}")

        # -----------------------------------
        # STEP 1 - SPEAKER DIARIZATION
        # -----------------------------------

        print("[DIARIZATION] Processing...")

        diarization = diarize_transcript(transcript)

        diarized_text = diarization.get("diarized", transcript)

        print("[DIARIZATION] Done")

        # -----------------------------------
        # STEP 2 - MEDICAL SUMMARY
        # -----------------------------------

        print("[SUMMARY] Generating medical summary...")

        summary_result = generate_medical_summary(diarized_text)

        medical_summary = summary_result.get("summary", "")

        print("[SUMMARY] Done")

        # -----------------------------------
        # STEP 3 - REPORT GENERATION
        # -----------------------------------

        print("[REPORT] Generating report...")

        report_result = generate_report(
            doctor_id,
            patient_id,
            transcript,
            diarized_text,
            medical_summary
        )

        medical_report = report_result.get("report", "")

        print("[REPORT] Done")

        return {
            "success": True,
            "transcript": transcript,
            "diarized": diarized_text,
            "summary": medical_summary,
            "report": medical_report,
            "doctor_id": doctor_id,
            "patient_id": patient_id,
            "file": file_path
        }

    except Exception as e:

        print(f"[GROQ WHISPER] Error: {e}")

        return {
            "success": False,
            "error": str(e)
        }