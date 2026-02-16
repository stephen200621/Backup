import urllib.request
import urllib.parse
import json

def test_login_urllib(email, password):
    url = "http://localhost:8001/auth/token"
    data = urllib.parse.urlencode({
        "username": email,
        "password": password
    }).encode()
    
    req = urllib.request.Request(url, data=data, method="POST")
    
    try:
        with urllib.request.urlopen(req) as response:
            print(f"Status Code: {response.status}")
            print(f"Response: {response.read().decode()}")
    except urllib.error.HTTPError as e:
        print(f"Status Code: {e.code}")
        print(f"Error: {e.read().decode()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing login for AshaS@gmail.com with 'password123'...")
    test_login_urllib("AshaS@gmail.com", "password123")
    
    print("\nTesting login for ashas@gmail.com (lowercase) with 'password123'...")
    test_login_urllib("ashas@gmail.com", "password123")
