import requests
import random
import string

BASE_URL = "http://localhost:5000/api"

def generate_random_email():
    return ''.join(random.choices(string.ascii_lowercase, k=8)) + "@admin.com"

def verify():
    email = generate_random_email()
    password = "password123"
    print(f"Testing with unique admin: {email}")
    
    try:
        # 1. Register new admin
        reg_resp = requests.post(f"{BASE_URL}/auth/register", json={
            "name": "Test Admin",
            "email": email,
            "password": password,
            "role": "admin"
        })
        print(f"Registration Status: {reg_resp.status_code}")
        
        # 2. Login
        login_resp = requests.post(f"{BASE_URL}/auth/login", json={
            "email": email,
            "password": password
        })
        print(f"Login Status: {login_resp.status_code}")
        
        token = login_resp.json().get('access_token')
        if not token:
            print(f"Login FAILED: {login_resp.text}")
            return
            
        headers = {"Authorization": f"Bearer {token}"}

        # 3. Check overview
        resp = requests.get(f"{BASE_URL}/dashboard/overview", headers=headers)
        print(f"Overview Status: {resp.status_code}")
        if resp.status_code == 200:
            data = resp.json()
            print("Dashboard Data Received successfully!")
            print(f"Total Students: {data.get('total_students')}")
            print(f"Total Rooms: {data.get('total_rooms')}")
        else:
            print(f"Dashboard Error: {resp.text}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify()
