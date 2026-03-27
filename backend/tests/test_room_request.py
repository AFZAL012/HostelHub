import requests
import json

BASE_URL = "http://localhost:5000/api"

def login(email, password):
    resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
    if resp.status_code == 200:
        return resp.json()['access_token']
    return None

def test_room_request_flow(student_token, admin_token, preferred_room_id):
    s_headers = {"Authorization": f"Bearer {student_token}"}
    a_headers = {"Authorization": f"Bearer {admin_token}"}
    
    print("\n--- Testing Room Request Flow ---")
    
    # 1. Student submits request
    req_data = {
        "preferred_room_id": preferred_room_id,
        "reason": "Need a quiet room for study"
    }
    resp = requests.post(f"{BASE_URL}/rooms/request", json=req_data, headers=s_headers)
    print(f"Submit Request: {resp.status_code}")
    if resp.status_code != 201:
        print(f"Error: {resp.text}")
        return
    
    request_id = resp.json()['request']['request_id']
    print(f"Created Request ID: {request_id}")
    
    # 2. Warden views requests
    resp = requests.get(f"{BASE_URL}/rooms/requests?status=pending", headers=a_headers)
    print(f"Get Pending Requests: {resp.status_code}")
    if resp.status_code == 200:
        print(f"Pending Requests Count: {len(resp.json())}")
    
    # 3. Warden approves request
    approve_data = {"status": "approved"}
    resp = requests.put(f"{BASE_URL}/rooms/requests/{request_id}", json=approve_data, headers=a_headers)
    print(f"Approve Request: {resp.status_code}")
    if resp.status_code == 200:
        print("Request Approved successfully")
        
    # 4. Verify student allocation
    # Need to get student_id from token or just check get_me
    resp = requests.get(f"{BASE_URL}/auth/me", headers=s_headers)
    if resp.status_code == 200:
        student = resp.json().get('student', {})
        print(f"Student Allocated Room ID: {student.get('room_id')}")
        if student.get('room_id') == preferred_room_id:
            print("SUCCESS: Automatic allocation confirmed.")
        else:
            print("FAILURE: Room ID does not match.")

if __name__ == "__main__":
    print("Room Request Verification Script")
    # To run: python tests/test_room_request.py <student_token> <admin_token> <room_id>
