import requests
import random
import string

BASE_URL = "http://localhost:5000/api"

def generate_random_email():
    return ''.join(random.choices(string.ascii_lowercase, k=8)) + "@test.com"

def test_registration():
    email = generate_random_email()
    print(f"Testing registration with email: {email}")
    try:
        resp = requests.post(f"{BASE_URL}/auth/register", json={
            "name": "Test User",
            "email": email,
            "password": "password123",
            "role": "student",
            "roll_number": "ROLL" + str(random.randint(1000, 9999))
        })
        print(f"Registration Response Status: {resp.status_code}")
        if resp.status_code == 201:
            print("Registration SUCCESS")
        else:
            print(f"Registration FAILED: {resp.json().get('error')}")
    except Exception as e:
        print(f"Connection Error: {e}")

if __name__ == "__main__":
    test_registration()
