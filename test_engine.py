import sys
import os
import asyncio
from bson import ObjectId
from datetime import datetime
from typing import Dict, Any, List

# Configure backend path
backend_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
sys.path.insert(0, backend_path)

# Import dummy/mock client requirements
import app.database.mongodb as mongodb

# ── IN-MEMORY MOCK MONGO DATABASE ─────────────────────────────────────────────

class MockCursor:
    def __init__(self, docs):
        self.docs = docs

    async def to_list(self, length=100):
        return self.docs[:length]


class MockCollection:
    def __init__(self, name):
        self.name = name
        self.docs = []

    async def count_documents(self, filter_query):
        return len(self.docs)

    async def insert_many(self, documents):
        inserted_ids = []
        for doc in documents:
            if "_id" not in doc:
                doc["_id"] = ObjectId()
            self.docs.append(doc)
            inserted_ids.append(doc["_id"])
        
        class InsertManyResult:
            def __init__(self, ids):
                self.inserted_ids = ids
        return InsertManyResult(inserted_ids)

    async def insert_one(self, document):
        if "_id" not in document:
            document["_id"] = ObjectId()
        self.docs.append(document)
        
        class InsertOneResult:
            def __init__(self, oid):
                self.inserted_id = oid
        return InsertOneResult(document["_id"])

    async def create_index(self, keys, **kwargs):
        pass

    async def find_one(self, filter_query, sort=None):
        target_docs = self.docs
        if sort:
            # Simple sorting by uploaded_at if sorting reports
            # sort is a list of tuples: [("uploaded_at", -1)]
            field, direction = sort[0]
            target_docs = sorted(
                target_docs,
                key=lambda x: x.get(field, datetime.min),
                reverse=(direction == -1)
            )

        for doc in target_docs:
            match = True
            for k, v in filter_query.items():
                if k == "_id":
                    if ObjectId(doc.get("_id")) != ObjectId(v):
                        match = False
                elif k == "user_id":
                    if ObjectId(doc.get("user_id")) != ObjectId(v):
                        match = False
                elif k == "status":
                    if doc.get("status") != v:
                        match = False
                else:
                    if doc.get(k) != v:
                        match = False
            if match:
                return doc
        return None

    def find(self, filter_query):
        # Return all documents for simplicity in catalog list
        return MockCursor(self.docs)


class MockDatabase:
    def __init__(self):
        self.collections = {}

    def __getitem__(self, name):
        if name not in self.collections:
            self.collections[name] = MockCollection(name)
        return self.collections[name]


# ── MONKEYPATCH MONGODB FUNCTIONS BEFORE IMPORTING APP ────────────────────

mock_db = MockDatabase()

async def mock_connect():
    print("[MOCK-DB] Database connected successfully.")
    # Initialize seeds on startup
    await mongodb.seed_database(mock_db)

async def mock_close():
    print("[MOCK-DB] Database connection closed.")

def mock_get_db():
    return mock_db

mongodb.connect_to_mongo = mock_connect
mongodb.close_mongo_connection = mock_close
mongodb.get_database = mock_get_db

# ── NOW IMPORT TESTCLIENT AND RUN TESTS ─────────────────────────────────────

from fastapi.testclient import TestClient
from app.main import app

def run_tests():
    print("------- STARTING PYTEST ENGINE INTEGRATION TESTS -------")
    
    with TestClient(app) as client:
        # Seed logic is auto-triggered in mock_connect
        
        # Register a test user
        register_payload = {
            "email": f"test_diet_{int(datetime.utcnow().timestamp())}@mediplate.ai",
            "password": "SecurePassword123!",
            "full_name": "Test Diet User",
            "age": 45,
            "gender": "Female",
            "weight": 70.0,
            "height": 165.0,
            "target_weight": 65.0,
            "activity_level": "Light",
            "conditions": ["hypertension", "diabetes"],
            "dietary_preference": "Low Sodium"
        }
        
        print("[TEST] Registering user...")
        reg_resp = client.post("/auth/register", json=register_payload)
        assert reg_resp.status_code == 201, f"Failed registration: {reg_resp.text}"
        
        # Login
        print("[TEST] Logging in user...")
        login_resp = client.post("/auth/login", data={
            "username": register_payload["email"],
            "password": register_payload["password"]
        })
        assert login_resp.status_code == 200, f"Failed login: {login_resp.text}"
        token = login_resp.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Get current user ID
        profile_resp = client.get("/auth/profile", headers=headers)
        assert profile_resp.status_code == 200
        user_profile = profile_resp.json()
        user_id = user_profile["id"]
        print(f"[TEST] Logged in user ID: {user_id}")
        
        # 2. Test Recommendation Endpoint with NO completed report
        print("[TEST] Fetching recommendations before upload...")
        rec_empty_resp = client.get("/food/recommendations", headers=headers)
        assert rec_empty_resp.status_code == 200
        rec_empty_data = rec_empty_resp.json()
        assert rec_empty_data.get("medical_profile") is None
        assert "Upload a medical report" in rec_empty_data.get("message", "")
        print("[OK] Empty medical profile correctly returned.")
        
        # 3. Insert mock completed medical report directly to Mock DB
        print("[TEST] Injecting completed medical report into Mock MongoDB...")
        
        # Get reference to the reports collection
        reports_col = mock_db["reports"]
        report_doc = {
            "user_id": ObjectId(user_id),
            "file_name": "lab_report_july.pdf",
            "file_url": "http://example.com/file.pdf",
            "mime_type": "application/pdf",
            "status": "completed",
            "uploaded_at": datetime.utcnow(),
            "processed_at": datetime.utcnow(),
            "analysis_result": {
                "clinical_summary": "Patient shows elevated blood sugar levels and high blood pressure.",
                "conditions": ["hypertension", "diabetes"],
                "abnormal_biomarkers": ["Blood Glucose", "Systolic BP"],
                "foods_to_avoid": ["Cake", "Soda", "Pizza", "Chips"],
                "recommended_foods": ["Spinach", "Salmon", "Quinoa", "Oatmeal"],
                "warnings": ["Restrict sodium and high GI levels."],
                "risk_score": 85
            }
        }
        
        # Use simple synchronous list append for mock
        reports_col.docs.append(report_doc)
        print("[TEST] Report successfully inserted.")
        
        # 4. Test Recommendation Endpoint WITH completed report
        print("[TEST] Fetching recommendations after report upload...")
        rec_filled_resp = client.get("/food/recommendations", headers=headers)
        assert rec_filled_resp.status_code == 200
        rec_filled_data = rec_filled_resp.json()
        
        assert rec_filled_data["based_on"] == "Latest Medical Report"
        assert "diabetes" in rec_filled_data["conditions"]
        assert "Soda" in rec_filled_data["avoid_foods"]
        assert len(rec_filled_data["recommended_menu"]) > 0
        
        # Ensure avoided foods are filtered out
        for menu_item in rec_filled_data["recommended_menu"]:
            assert menu_item["name"] not in ["Cake", "Soda", "Pizza", "Chips"], f"Avoided food {menu_item['name']} returned!"
            
        print("[OK] Food recommendations returns filtered catalog items successfully.")
        
        # 5. Populate and verify foods catalog
        foods = mock_db["foods"].docs
        food_id_map = {f["name"].lower(): str(f["_id"]) for f in foods}
        
        # Get restaurant
        restaurant_id = str(mock_db["restaurants"].docs[0]["_id"])
        print(f"[TEST] Using restaurant ID: {restaurant_id}")
        
        # Create safe order payload
        # 'salmon' & 'spinach'
        safe_payload = {
            "restaurant_id": restaurant_id,
            "items": [
                {"food_id": food_id_map["salmon"], "quantity": 1},
                {"food_id": food_id_map["spinach"], "quantity": 2}
            ],
            "delivery_address": "456 Greenfield Ave",
            "notes": "No plastic cutlery"
        }
        
        print("[TEST] Creating safe order...")
        safe_order_resp = client.post("/orders", json=safe_payload, headers=headers)
        assert safe_order_resp.status_code == 201, safe_order_resp.text
        safe_order_data = safe_order_resp.json()
        
        assert safe_order_data["success"] is True
        assert len(safe_order_data["warnings"]) == 0
        assert safe_order_data["overall_order_score"] == "Healthy"
        print("[OK] Safe order evaluated as Healthy with no warnings.")
        
        # Create risky order payload
        # 'pizza' & 'soda'
        risky_payload = {
            "restaurant_id": restaurant_id,
            "items": [
                {"food_id": food_id_map["pizza"], "quantity": 1},
                {"food_id": food_id_map["soda"], "quantity": 1}
            ],
            "delivery_address": "456 Greenfield Ave",
            "notes": "Deliver ASAP"
        }
        
        print("[TEST] Creating risky order...")
        risky_order_resp = client.post("/orders", json=risky_payload, headers=headers)
        assert risky_order_resp.status_code == 201, risky_order_resp.text
        risky_order_data = risky_order_resp.json()
        
        assert risky_order_data["success"] is True
        assert len(risky_order_data["warnings"]) >= 2
        # Check warnings contents
        foods_warned = [w["food"].lower() for w in risky_order_data["warnings"]]
        assert "pizza" in foods_warned
        assert "soda" in foods_warned
        # Verify overall risk and healthy alternatives are suggested
        assert risky_order_data["overall_order_score"] == "High Risk"
        assert len(risky_order_data["healthy_alternatives"]) > 0
        print("[OK] Risky order evaluated as High Risk with specific health warnings.")
        
        # 6. Verify order history contains warnings and scores
        orders_resp = client.get("/orders", headers=headers)
        assert orders_resp.status_code == 200
        orders_data = orders_resp.json()
        # The first order in paginated list is newest
        latest_order = orders_data["orders"][0]
        assert latest_order["overall_order_score"] == "High Risk"
        assert len(latest_order["warnings"]) == 2
        print("[OK] Order history correctly reports warnings and scores.")
        
        print("------- ALL TESTS PASSED SUCCESSFULLY! -------")


if __name__ == "__main__":
    run_tests()
