import requests

BASE_URL = "http://localhost:5000/api"

def test_login():
    try:
        resp = requests.post(f"{BASE_URL}/auth/login", json={
            "email": "admin@test.com",
            "password": "password123"
        })
        print(f"Login Response Status: {resp.status_code}")
        if resp.status_code == 200:
            print("Login SUCCESS")
            print(f"User Role: {resp.json().get('user', {}).get('role')}")
        else:
            print(f"Login FAILED: {resp.json().get('error')}")
    except Exception as e:
        print(f"Connection Error: {e}")

if __name__ == "__main__":
    test_login()
