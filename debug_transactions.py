import requests
import json
import datetime

BASE_URL = "http://localhost:8001"

def debug_transactions():
    print("--- Debug Transactions ---")
    
    # 1. Login to get token
    # We need a user. I'll register a new temporary user.
    email = f"trans_debug_{int(datetime.datetime.now().timestamp())}@example.com"
    password = "password123"
    name = "Trans Debugger"
    
    print(f"1. Registering: {email}")
    try:
        resp = requests.post(f"{BASE_URL}/auth/register", json={"email": email, "password": password, "name": name})
        if resp.status_code not in [200, 201]:
            print(f"   Reg Failed: {resp.text}")
            return
    except Exception as e:
        print(f"   Reg Error: {e}")
        return

    # Login
    print("2. Logging in...")
    resp = requests.post(f"{BASE_URL}/auth/token", data={"username": email, "password": password})
    if resp.status_code != 200:
        print(f"   Login Failed: {resp.text}")
        return
    token = resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("   Token acquired.")

    # 3. Create Transaction
    # Payload matching frontend
    payload = {
        "amount": 50.0,
        "type": "expense",
        "category": "DebugCategory",
        "note": "Debug Note",
        "date": datetime.datetime.now().isoformat()
    }
    
    print(f"3. Posting Transaction: {payload}")
    resp = requests.post(f"{BASE_URL}/transactions/", json=payload, headers=headers)
    print(f"   Status: {resp.status_code}")
    print(f"   Response: {resp.text}")
    
    if resp.status_code != 200:
        print("   CREATION FAILED!")
        return

    # 4. Fetch Transactions
    print("4. Fetching Transactions...")
    resp = requests.get(f"{BASE_URL}/transactions/", headers=headers)
    print(f"   Status: {resp.status_code}")
    print(f"   Body: {resp.json()}")

if __name__ == "__main__":
    debug_transactions()
