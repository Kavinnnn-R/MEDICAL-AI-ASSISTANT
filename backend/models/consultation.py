from datetime import datetime
from utils.db import consultations_collection


def save_consultation(
    consultation_id,
    doctor_id,
    patient_id,
    transcript,
    diarized,
    summary,
    report,
    audio_file
):
    document = {
        "consultation_id": consultation_id,
        "doctor_id": doctor_id,
        "patient_id": patient_id,
        "transcript": transcript,
        "diarized": diarized,
        "summary": summary,
        "report": report,
        "audio_file": audio_file,
        "created_at": datetime.now()
    }

    consultations_collection.insert_one(document)

    return document


def get_all_consultations():
    consultations = list(
        consultations_collection
        .find({}, {"_id": 0})
        .sort("created_at", -1)
    )

    return consultations


def get_consultation_by_id(consultation_id):
    consultation = consultations_collection.find_one(
        {"consultation_id": consultation_id},
        {"_id": 0}
    )

    return consultation