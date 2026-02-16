from fastapi.testclient import TestClient
from backend.main import app
import sys

# Catch all exceptions and print traceback
def test_login():
    print("Initializing TestClient...")
    client = TestClient(app)
    
    print("Testing login...")
    try:
        response = client.post(
            "/auth/token",
            data={"username": "AshaS@gmail.com", "password": "password123"},
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        print(f"Status Code: {response.status_code}")
        if response.status_code != 200:
            print(f"Response: {response.json()}")
        else:
            print("Login successful!")
            print(f"Token: {response.json()}")
            
    except Exception as e:
        print("EXCEPTION CAUGHT DURING LOGIN:")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_login()
