from flask import Flask
from flask_cors import CORS
from config import Config

from routes.audio import audio_bp
from routes.report import report_bp

from routes.consultations import consultations_bp

import os

app = Flask(__name__)

CORS(app, resources={r"/api/*": {"origins": "*"}})

# Create folders automatically
os.makedirs(Config.AUDIO_UPLOAD_DIR, exist_ok=True)
os.makedirs(Config.REPORTS_DIR, exist_ok=True)

# Register routes
app.register_blueprint(audio_bp)
app.register_blueprint(report_bp)
app.register_blueprint(consultations_bp)

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "service": "Medical AI Assistant"
    }

if __name__ == "__main__":
    app.run(debug=True, port=5000)