import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY       = os.getenv("SECRET_KEY", "dev-secret-key")
    MONGO_URI        = os.getenv("MONGO_URI", "mongodb://localhost:27017/medical_ai")
    OPENAI_API_KEY   = os.getenv("OPENAI_API_KEY", "")
    GROQ_API_KEY     = os.getenv("GROQ_API_KEY", "")
    GEMINI_API_KEY   = os.getenv("GEMINI_API_KEY", "")
    HF_TOKEN         = os.getenv("HF_TOKEN", "")
    FIREBASE_CREDS   = os.getenv("FIREBASE_CREDENTIALS_PATH", "./firebase-credentials.json")
    AUDIO_UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "audio")
    REPORTS_DIR      = os.path.join(os.path.dirname(__file__), "reports")
    MAX_AUDIO_SIZE   = 50 * 1024 * 1024