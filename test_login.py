import requests

def test_login(email, password):
    url = "http://localhost:8001/auth/token"
    payload = {
        "username": email,
        "password": password
    }
    try:
        response = requests.post(url, data=payload)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing login for AshaS@gmail.com with 'password123'...")
    test_login("AshaS@gmail.com", "password123")
    
    print("\nTesting login for ashas@gmail.com (lowercase) with 'password123'...")
    test_login("ashas@gmail.com", "password123")
