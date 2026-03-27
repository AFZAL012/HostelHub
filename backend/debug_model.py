from app import create_app
import json

def debug_flow():
    app = create_app()
    client = app.test_client()

    # 1. Login Rahul
    r = client.post('/api/auth/login', json={"email":"rahul@test.com","password":"student123"})
    print(f"Login Rahul Status: {r.status_code}")
    student_token = r.get_json()['access_token']

    # 2. Login Admin
    r = client.post('/api/auth/login', json={"email":"admin@test.com","password":"admin123"})
    print(f"Login Admin Status: {r.status_code}")
    admin_token = r.get_json()['access_token']

    # 3. Apply Leave
    leave_data = {
        "from_date": "2026-04-01",
        "to_date": "2026-04-05",
        "leave_type": "home_visit",
        "reason": "Family function",
        "destination": "Home City"
    }
    r = client.post('/api/leave/', json=leave_data, headers={"Authorization": f"Bearer {student_token}"})
    print(f"Apply Leave Status: {r.status_code}")
    print(f"Apply Leave Response: {r.data.decode()}")

    if r.status_code == 201:
        leave_id = r.get_json()['leave_id']
        print(f"Applied Leave. ID: {leave_id}")

        # 4. Approve Leave
        approve_data = {"status": "approved", "review_note": "Approved via debug"}
        r = client.put(f'/api/leave/review/{leave_id}', json=approve_data, headers={"Authorization": f"Bearer {admin_token}"})
        print(f"Approve Status: {r.status_code}")
        print(f"Approve Response: {r.data.decode()}")
    else:
        print("Failed to apply leave.")

if __name__ == "__main__":
    debug_flow()
