from datetime import datetime

def generate_report(
    doctor_id,
    patient_id,
    transcript,
    diarized_text,
    medical_summary
):
    try:

        report = f"""
========================================
MEDICAL CONSULTATION REPORT
========================================

Doctor ID:
{doctor_id}

Patient ID:
{patient_id}

Consultation Date:
{datetime.now().strftime("%d-%m-%Y %H:%M:%S")}

----------------------------------------
MEDICAL SUMMARY
----------------------------------------

{medical_summary}

----------------------------------------
DOCTOR-PATIENT DIALOGUE
----------------------------------------

{diarized_text}

----------------------------------------
RAW TRANSCRIPT
----------------------------------------

{transcript}

========================================
END OF REPORT
========================================
"""

        return {
            "success": True,
            "report": report
        }

    except Exception as e:

        return {
            "success": False,
            "error": str(e)
        }