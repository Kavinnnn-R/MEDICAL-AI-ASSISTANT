from flask import Blueprint, send_file, jsonify
from utils.pdf_generator import create_pdf
from routes.audio import transcription_results
from config import Config
import os

report_bp = Blueprint("report", __name__)

@report_bp.get("/api/report/pdf/<consultation_id>")
def download_report(consultation_id):

    result = transcription_results.get(consultation_id)

    if not result:
        return jsonify({"error": "Report not found"}), 404

    report_text = result.get("report", "")

    pdf_path = os.path.join(
        Config.REPORTS_DIR,
        f"{consultation_id}.pdf"
    )

    create_pdf(report_text, pdf_path)

    return send_file(
        pdf_path,
        as_attachment=True,
        download_name="medical_report.pdf"
    )