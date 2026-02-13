import requests
import json
import time

BASE_URL = "http://localhost:8001"

def run_debug():
    print("--- Starting Debug V2 ---")
    
    # 0. Check Root
    try:
        resp = requests.get(BASE_URL)
        print(f"Server check: {resp.status_code}")
    except Exception as e:
        print(f"SERVER CRITICAL FAIL: {e}")
        return

    # 1. Register a FRESH user
    # Use a unique email every run to avoid conflicts
    unique_id = int(time.time())
    email = f"user_{unique_id}@example.com"
    password = "password123"
    name = "Test User"
    
    print(f"1. Registering: {email}")
    try:
        resp = requests.post(f"{BASE_URL}/auth/register", json={
            "email": email,
            "password": password,
            "name": name
        })
        print(f"   Status: {resp.status_code}")
        if resp.status_code not in [200, 201]:
            print("   Registration FAILED:", resp.text)
            return
        # If response is User object
        user_data = resp.json()
        print(f"   Success! User ID: {user_data.get('id', 'Unknown')}")
    except Exception as e:
        print(f"   EXCEPTION: {e}")
        return

    # 2. Login
    print("2. Logging in...")
    try:
        # FastAPI OAuth2PasswordRequestForm expects form-data
        resp = requests.post(f"{BASE_URL}/auth/token", data={
            "username": email,
            "password": password
        })
        print(f"   Status: {resp.status_code}")
        if resp.status_code != 200:
            print("   Login FAILED:", resp.text)
            return

        token_data = resp.json()
        token = token_data.get("access_token")
        if not token:
            print("   ERROR: No access_token returned")
            return
        
        print(f"   Success! Token received (len={len(token)})")

        # 3. Fetch /me (Profile)
        print("3. Fetching Profile (/auth/me)...")
        headers = {"Authorization": f"Bearer {token}"}
        resp = requests.get(f"{BASE_URL}/auth/me", headers=headers)
        
        print(f"   Status: {resp.status_code}")
        if resp.status_code == 200:
            profile = resp.json()
            print(f"   Success! Profile: {profile}")
            if profile.get("name") == name:
                 print("   VERIFIED: Name matches.")
            else:
                 print("   WARNING: Name mismatch.")
        else:
            print(f"   Profile Fetch FAILED: {resp.text}")

    except Exception as e:
        print(f"   EXCEPTION: {e}")

if __name__ == "__main__":
    run_debug()
