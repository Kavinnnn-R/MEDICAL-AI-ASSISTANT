from unittest import result

from flask import Blueprint, request, jsonify
import os, uuid
from config import Config
from agents.speech_agent import transcribe_audio
from threading import Thread
from models.consultation import save_consultation

audio_bp = Blueprint("audio", __name__)

transcription_results = {}

@audio_bp.post("/api/transcribe")
def transcribe():
    if "audio" not in request.files:
        return jsonify({"error": "No audio file provided"}), 400

    audio_file = request.files["audio"]
    doctor_id  = request.form.get("doctor_id", "unknown")
    patient_id = request.form.get("patient_id", "unknown")

    filename        = f"{uuid.uuid4()}.webm"
    consultation_id = str(uuid.uuid4())
    save_path       = os.path.join(Config.AUDIO_UPLOAD_DIR, filename)
    audio_file.save(save_path)

    print(f"[AUDIO] Saved: {filename} | Doctor: {doctor_id} | Patient: {patient_id}")

    def run_transcription():
        result = transcribe_audio(save_path, doctor_id, patient_id)

        if result.get("success"):
            save_consultation(
                consultation_id=consultation_id,
                doctor_id=result.get("doctor_id", doctor_id),
                patient_id=result.get("patient_id", patient_id),
                transcript=result.get("transcript", ""),
                diarized=result.get("diarized", ""),
                summary=result.get("summary", ""),
                report=result.get("report", ""),
                audio_file=result.get("file", save_path)
            )

        result["consultation_id"] = consultation_id

        transcription_results[consultation_id] = result

        print(f"[TRANSCRIPT] {result}")

    Thread(target=run_transcription).start()

    return jsonify({
        "status":          "processing",
        "consultation_id": consultation_id,
        "file":            filename,
        "message":         "Transcription started"
    }), 202


@audio_bp.get("/api/result/<consultation_id>")
def get_result(consultation_id):
    result = transcription_results.get(consultation_id)
    if not result:
        return jsonify({"status": "processing"}), 202
    return jsonify({"status": "done", "result": result}), 200