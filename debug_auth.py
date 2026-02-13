import requests
import json

BASE_URL = "http://localhost:8000"

def run_debug():
    # 1. Register
    email = "debug_user_123@example.com"
    password = "password123"
    name = "Debug User"
    
    print(f"Registering user: {email}")
    try:
        resp = requests.post(f"{BASE_URL}/auth/register", json={
            "email": email,
            "password": password,
            "name": name
        })
        print(f"Register status: {resp.status_code}")
        if resp.status_code not in [200, 400]:
            print("Register failed:", resp.text)
    except Exception as e:
        print(f"Register threw exception: {e}")

    # 2. Login
    print("Logging in...")
    try:
        resp = requests.post(f"{BASE_URL}/auth/token", data={
            "username": email,
            "password": password
        })
        print(f"Login status: {resp.status_code}")
        if resp.status_code != 200:
            print("Login failed:", resp.text)
            return

        token = resp.json().get("access_token")
        if not token:
            print("No access token found in login response")
            return
        
        print("Login successful.")

        # 3. Fetch /me
        print("Fetching /auth/me...")
        resp = requests.get(f"{BASE_URL}/auth/me", headers={
            "Authorization": f"Bearer {token}"
        })
        print(f"Me status: {resp.status_code}")
        print("Me response:", resp.text)

    except Exception as e:
        print(f"Login/Me threw exception: {e}")

if __name__ == "__main__":
    run_debug()
