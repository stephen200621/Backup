from fastapi.testclient import TestClient
import sys
import os

# Ensure backend package found
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend.main import app

client = TestClient(app)

def test_register_debug():
    print("Testing /auth/register ...")
    response = client.post(
        "/auth/register",
        json={
            "email": "debug_client_001@example.com",
            "password": "password123",
            "name": "Debug Client"
        }
    )
    print(f"Status: {response.status_code}")
    try:
        print(f"Body: {response.json()}")
    except:
        print(f"Body (text): {response.text}")

if __name__ == "__main__":
    test_register_debug()
