import requests
import json

BASE_URL = "http://localhost:5000/api"

def login(email, password):
    resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if resp.status_code == 200:
        return resp.json()['access_token']
    return None

def test_student_privacy(student_token, other_student_id, other_payment_id, other_leave_id):
    headers = {"Authorization": f"Bearer {student_token}"}
    
    print("\n--- Testing Student Privacy ---")
    
    # 1. Dashboard Overview
    resp = requests.get(f"{BASE_URL}/dashboard/overview", headers=headers)
    print(f"Dashboard Overview (Student): {resp.status_code}")
    if resp.status_code == 200:
        data = resp.json()
        print(f"Returned Role: {data.get('role')}")
    
    # 2. Other Student Profile
    resp = requests.get(f"{BASE_URL}/students/{other_student_id}", headers=headers)
    print(f"Other Student Profile: {resp.status_code} (Expected 403)")
    
    # 3. Other Payment
    resp = requests.get(f"{BASE_URL}/payments/{other_payment_id}", headers=headers)
    print(f"Other Payment: {resp.status_code} (Expected 403)")
    
    # 4. Other Leave
    resp = requests.get(f"{BASE_URL}/leave/{other_leave_id}", headers=headers)
    print(f"Other Leave: {resp.status_code} (Expected 403)")
    
    # 5. Rooms (Occupants check)
    resp = requests.get(f"{BASE_URL}/rooms/?include_students=true", headers=headers)
    print(f"Rooms with students: {resp.status_code}")
    if resp.status_code == 200:
        rooms = resp.json()
        occupants_found = any(len(r.get('students', [])) > 0 for r in rooms)
        print(f"Occupants visible: {occupants_found} (Expected False)")

def test_admin_full_access(admin_token, student_id):
    headers = {"Authorization": f"Bearer {admin_token}"}
    
    print("\n--- Testing Admin Full Access ---")
    
    # 1. Dashboard Overview (Aggregate)
    resp = requests.get(f"{BASE_URL}/dashboard/overview", headers=headers)
    print(f"Dashboard Overview (Admin): {resp.status_code}")
    if resp.status_code == 200:
        print(f"Total Students: {resp.json().get('total_students')}")
    
    # 2. Any Student Profile
    resp = requests.get(f"{BASE_URL}/students/{student_id}", headers=headers)
    print(f"Any Student Profile: {resp.status_code} (Expected 200)")

if __name__ == "__main__":
    # Note: These IDs and credentials should be adjusted based on actual seed data
    # This is a template for the user to run or for me to run if I have a running server.
    print("Verification script created. Ensure the backend server is running.")
    print("Usage: python tests/test_privacy.py <student_token> <admin_token> <other_student_id> ...")
