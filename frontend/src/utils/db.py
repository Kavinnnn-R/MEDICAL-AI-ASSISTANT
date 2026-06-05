from pymongo import MongoClient
from config import Config

client = MongoClient(Config.MONGO_URI)

db = client.get_database()

consultations_collection = db["consultations"]


def test_connection():
    try:
        client.admin.command("ping")
        print("[MONGODB] Connected successfully")
        return True
    except Exception as e:
        print(f"[MONGODB] Connection failed: {e}")
        return False