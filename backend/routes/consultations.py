from flask import Blueprint, jsonify
from models.consultation import (
    get_all_consultations,
    get_consultation_by_id
)

consultations_bp = Blueprint("consultations", __name__)


@consultations_bp.get("/api/consultations")
def consultations():
    data = get_all_consultations()

    return jsonify({
        "success": True,
        "consultations": data
    }), 200


@consultations_bp.get("/api/consultations/<consultation_id>")
def consultation_detail(consultation_id):
    data = get_consultation_by_id(consultation_id)

    if not data:
        return jsonify({
            "success": False,
            "error": "Consultation not found"
        }), 404

    return jsonify({
        "success": True,
        "consultation": data
    }), 200