import requests
import random
import string

BASE_URL = "http://localhost:5000/api"

def generate_random_roll():
    return "STU" + "".join(random.choices(string.digits, k=5))

def verify_student_access():
    email = f"student_{random.randint(100,999)}@test.com"
    roll = generate_random_roll()
    password = "password123"
    
    print(f"Testing with unique student: {email} / {roll}")
    
    try:
        # 1. Register student
        reg_resp = requests.post(f"{BASE_URL}/auth/register", json={
            "name": "Test Student", "email": email, "password": password, "role": "student", "roll_number": roll
        })
        print(f"Registration Status: {reg_resp.status_code}")
        
        # 2. Login
        login_resp = requests.post(f"{BASE_URL}/auth/login", json={
            "email": email, "password": password
        })
        token = login_resp.json().get('access_token')
        headers = {"Authorization": f"Bearer {token}"}

        # 3. Check room requests (should NOT return 403 now)
        resp = requests.get(f"{BASE_URL}/rooms/requests", headers=headers)
        print(f"Room Requests Status: {resp.status_code}")
        if resp.status_code == 200:
            print("Access GRANTED. Student can view their requests.")
            print(f"Data: {resp.json()}")
        else:
            print(f"Access DENIED: {resp.text}")

        # 4. Check available rooms (should also be accessible)
        resp2 = requests.get(f"{BASE_URL}/rooms/?available=true", headers=headers)
        print(f"Available Rooms Status: {resp2.status_code}")
        if resp2.status_code == 200:
            print("Access GRANTED for available rooms list.")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify_student_access()
